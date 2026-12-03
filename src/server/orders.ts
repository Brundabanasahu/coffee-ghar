import { Prisma, type OrderStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { conflict, notFound, unprocessable } from "./errors";
import { quote, type CartLineInput } from "./pricing";

export type Address = {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

export type CheckoutInput = {
  userId: string;
  customerName: string;
  customerEmail: string;
  address: Address;
  items: CartLineInput[];
  couponCode?: string | null;
  idempotencyKey: string;
};

/** Allowed order transitions. Anything else is rejected with 422. */
export const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

const orderNumber = () =>
  `BH-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;

const include = { items: true } satisfies Prisma.OrderInclude;

/**
 * Checkout is ONE transaction:
 *   1. replay protection (Idempotency-Key per user)
 *   2. re-price every line from the DB (client prices are ignored)
 *   3. reserve stock with an atomic conditional UPDATE ... WHERE stock >= qty
 *      -> the row lock serialises concurrent buyers; the loser sees 0 rows and
 *         the whole transaction rolls back. A CHECK (stock >= 0) is the backstop.
 *   4. claim the coupon atomically, then insert order + lines + redemption
 */
export async function checkout(input: CheckoutInput) {
  const existing = await db.order.findUnique({
    where: { userId_idempotencyKey: { userId: input.userId, idempotencyKey: input.idempotencyKey } },
    include,
  });
  if (existing) return { order: existing, replayed: true };

  try {
    const order = await db.$transaction(
      async (tx) => {
        const q = await quote(tx, input.items, input.couponCode, input.userId);

        // Lock rows in a stable order so two multi-item carts cannot deadlock.
        const sorted = [...q.lines].sort((a, b) => a.productId.localeCompare(b.productId));
        for (const l of sorted) {
          const res = await tx.product.updateMany({
            where: { id: l.productId, active: true, stock: { gte: l.quantity } },
            data: { stock: { decrement: l.quantity } },
          });
          if (res.count === 0) {
            throw conflict("OUT_OF_STOCK", `Sorry, ${l.name} just sold out or has less stock than you asked for`, {
              productId: l.productId,
            });
          }
        }

        let couponId: string | null = null;
        if (q.coupon) {
          const claimed = await tx.$executeRaw`
            UPDATE "Coupon" SET "usedCount" = "usedCount" + 1
            WHERE code = ${q.coupon.code} AND active
              AND ("maxUses" IS NULL OR "usedCount" < "maxUses")`;
          if (claimed === 0) throw unprocessable("INVALID_COUPON", "That coupon has been fully redeemed");
          couponId = (await tx.coupon.findUniqueOrThrow({ where: { code: q.coupon.code } })).id;
        }

        const created = await tx.order.create({
          data: {
            number: orderNumber(),
            userId: input.userId,
            subtotalCents: q.subtotalCents,
            discountCents: q.discountCents,
            shippingCents: q.shippingCents,
            totalCents: q.totalCents,
            couponCode: q.coupon?.code ?? null,
            customerName: input.customerName,
            customerEmail: input.customerEmail,
            shippingAddress: input.address,
            idempotencyKey: input.idempotencyKey,
            items: {
              create: q.lines.map((l) => ({
                productId: l.productId,
                name: l.name,
                unitPriceCents: l.unitPriceCents,
                quantity: l.quantity,
              })),
            },
          },
          include,
        });
        if (couponId) {
          await tx.couponRedemption.create({ data: { couponId, userId: input.userId, orderId: created.id } });
        }
        return created;
      },
      { timeout: 15_000 },
    );
    return { order, replayed: false };
  } catch (e) {
    // Two identical requests raced past step 1: the unique index picks one winner.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      const winner = await db.order.findUnique({
        where: { userId_idempotencyKey: { userId: input.userId, idempotencyKey: input.idempotencyKey } },
        include,
      });
      if (winner) return { order: winner, replayed: true };
    }
    throw e;
  }
}

/** Customer/admin status change with transition rules. Cancelling restocks and frees the coupon. */
export async function changeStatus(orderId: string, to: OrderStatus) {
  return db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId }, include });
    if (!order) throw notFound("Order not found");
    if (!TRANSITIONS[order.status].includes(to)) {
      throw unprocessable("INVALID_TRANSITION", `Cannot move an order from ${order.status} to ${to}`, {
        allowed: TRANSITIONS[order.status],
      });
    }
    // Guarded update: if someone else changed the status first, count is 0.
    const res = await tx.order.updateMany({ where: { id: orderId, status: order.status }, data: { status: to } });
    if (res.count === 0) throw conflict("STALE_STATUS", "Order was updated by someone else, refresh and retry");

    if (to === "CANCELLED") {
      for (const it of order.items) {
        await tx.product.update({ where: { id: it.productId }, data: { stock: { increment: it.quantity } } });
      }
      if (order.couponCode) {
        const red = await tx.couponRedemption.findUnique({ where: { orderId } });
        if (red) {
          await tx.couponRedemption.delete({ where: { orderId } });
          await tx.coupon.update({ where: { id: red.couponId }, data: { usedCount: { decrement: 1 } } });
        }
      }
    }
    return tx.order.findUniqueOrThrow({ where: { id: orderId }, include });
  });
}

/**
 * Mock payment provider callback. Safe to deliver any number of times:
 * the unique PaymentEvent.eventId makes the second delivery a no-op.
 */
export async function applyPaymentEvent(eventId: string, orderId: string, type: "payment.succeeded") {
  try {
    return await db.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id: orderId } });
      if (!order) throw notFound("Order not found");
      await tx.paymentEvent.create({ data: { eventId, orderId, type } });
      if (order.paymentStatus === "PAID") return { duplicate: true }; // already paid via another event
      if (order.status === "CANCELLED") {
        throw unprocessable("ORDER_CANCELLED", "Cannot pay for a cancelled order");
      }
      await tx.order.update({
        where: { id: orderId },
        data: { paymentStatus: "PAID", status: order.status === "PENDING" ? "CONFIRMED" : order.status },
      });
      return { duplicate: false };
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { duplicate: true };
    throw e;
  }
}
