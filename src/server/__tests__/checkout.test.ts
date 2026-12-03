import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Address } from "@/server/orders";
import { applyPaymentEvent, changeStatus, checkout } from "@/server/orders";
import { couponProblem, discountFor, shippingFor } from "@/server/pricing";
import { db } from "@/lib/db";

const tag = `t${Date.now().toString(36)}`;
const address: Address = { line1: "1 Test St", city: "Austin", state: "TX", postalCode: "78701", country: "US" };
let categoryId: string;
const users: string[] = [];
const productIds: string[] = [];
const couponCodes: string[] = [];

async function makeUser(n: string) {
  const u = await db.user.create({ data: { email: `${tag}-${n}@test.dev`, name: n, passwordHash: "x" } });
  users.push(u.id);
  return u.id;
}
async function makeProduct(n: string, stock: number, priceCents = 2000) {
  const p = await db.product.create({
    data: { slug: `${tag}-${n}`, name: `Test ${n}`, description: "test product", categoryId, imageUrl: "/x", priceCents, stock },
  });
  productIds.push(p.id);
  return p;
}
const input = (userId: string, productId: string, quantity: number, extra: object = {}) => ({
  userId,
  customerName: "Test",
  customerEmail: "t@test.dev",
  address,
  items: [{ productId, quantity }],
  idempotencyKey: `${tag}-${Math.random().toString(36).slice(2)}`,
  ...extra,
});

beforeAll(async () => {
  categoryId = (await db.category.create({ data: { slug: `${tag}-cat`, name: "Test cat" } })).id;
});

afterAll(async () => {
  await db.paymentEvent.deleteMany({ where: { order: { userId: { in: users } } } });
  await db.couponRedemption.deleteMany({ where: { userId: { in: users } } });
  await db.orderItem.deleteMany({ where: { order: { userId: { in: users } } } });
  await db.order.deleteMany({ where: { userId: { in: users } } });
  await db.product.deleteMany({ where: { id: { in: productIds } } });
  await db.coupon.deleteMany({ where: { code: { in: couponCodes } } });
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.category.delete({ where: { id: categoryId } });
  await db.$disconnect();
});

describe("last unit in stock (required scenario)", () => {
  it("lets exactly one of two simultaneous buyers succeed", async () => {
    const p = await makeProduct("last-one", 1);
    const [a, b] = [await makeUser("a"), await makeUser("b")];
    const results = await Promise.allSettled([checkout(input(a, p.id, 1)), checkout(input(b, p.id, 1))]);

    const ok = results.filter((r) => r.status === "fulfilled");
    const failed = results.filter((r) => r.status === "rejected") as PromiseRejectedResult[];
    expect(ok).toHaveLength(1);
    expect(failed).toHaveLength(1);
    expect(failed[0].reason).toMatchObject({ status: 409, code: "OUT_OF_STOCK" });

    expect((await db.product.findUniqueOrThrow({ where: { id: p.id } })).stock).toBe(0);
    expect(await db.orderItem.count({ where: { productId: p.id } })).toBe(1);
  });

  it("never oversells under a burst of 10 buyers for 3 units", async () => {
    const p = await makeProduct("burst", 3);
    const buyers = await Promise.all(Array.from({ length: 10 }, (_, i) => makeUser(`burst${i}`)));
    const results = await Promise.allSettled(buyers.map((u) => checkout(input(u, p.id, 1))));
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(3);
    expect((await db.product.findUniqueOrThrow({ where: { id: p.id } })).stock).toBe(0);
  });

  it("rolls back everything when a later line is out of stock", async () => {
    const plenty = await makeProduct("plenty", 10);
    const none = await makeProduct("none", 0);
    const u = await makeUser("rollback");
    await expect(
      checkout({ ...input(u, plenty.id, 2), items: [{ productId: plenty.id, quantity: 2 }, { productId: none.id, quantity: 1 }] }),
    ).rejects.toMatchObject({ code: "OUT_OF_STOCK" });
    expect((await db.product.findUniqueOrThrow({ where: { id: plenty.id } })).stock).toBe(10);
  });
});

describe("idempotency", () => {
  it("replays the same Idempotency-Key without a second order or second stock deduction", async () => {
    const p = await makeProduct("idem", 5);
    const u = await makeUser("idem");
    const i = input(u, p.id, 2);
    const first = await checkout(i);
    const again = await checkout(i);
    expect(again.replayed).toBe(true);
    expect(again.order.id).toBe(first.order.id);
    expect((await db.product.findUniqueOrThrow({ where: { id: p.id } })).stock).toBe(3);
  });

  it("collapses two parallel identical requests into one order", async () => {
    const p = await makeProduct("idem-race", 5);
    const u = await makeUser("idem-race");
    const i = input(u, p.id, 1);
    const [x, y] = await Promise.all([checkout(i), checkout(i)]);
    expect(x.order.id).toBe(y.order.id);
    expect((await db.product.findUniqueOrThrow({ where: { id: p.id } })).stock).toBe(4);
  });
});

describe("server-side pricing", () => {
  it("charges the database price and snapshots it on the order", async () => {
    const p = await makeProduct("price", 5, 25000);
    const u = await makeUser("price");
    const { order } = await checkout(input(u, p.id, 2));
    expect(order.subtotalCents).toBe(50000);
    expect(order.shippingCents).toBe(4900);
    expect(order.totalCents).toBe(54900);
    await db.product.update({ where: { id: p.id }, data: { priceCents: 9999 } });
    expect((await db.orderItem.findFirstOrThrow({ where: { orderId: order.id } })).unitPriceCents).toBe(25000);
  });
});

describe("coupons", () => {
  const base = { id: "1", code: "X", description: "", type: "PERCENT" as const, value: 10, minSubtotalCents: 0, maxUses: null, usedCount: 0, perUserLimit: 1, expiresAt: null, active: true };
  it("validates expiry, minimum spend, caps and per-user limit", () => {
    expect(couponProblem(null, 100, 0)).toMatch(/not valid/);
    expect(couponProblem({ ...base, expiresAt: new Date(2000, 0, 1) }, 100, 0)).toMatch(/expired/);
    expect(couponProblem({ ...base, minSubtotalCents: 5000 }, 4999, 0)).toMatch(/Spend at least/);
    expect(couponProblem({ ...base, maxUses: 5, usedCount: 5 }, 100, 0)).toMatch(/fully redeemed/);
    expect(couponProblem(base, 100, 1)).toMatch(/already used/);
    expect(couponProblem(base, 100, 0)).toBeNull();
  });
  it("never discounts below zero and gives free shipping over the threshold", () => {
    expect(discountFor({ ...base, type: "FIXED", value: 500 }, 300)).toBe(300);
    expect(discountFor(base, 1999)).toBe(199);
    expect(shippingFor(99899)).toBe(4900);
    expect(shippingFor(99900)).toBe(0);
  });
  it("allows a coupon only up to its global cap, even with simultaneous buyers", async () => {
    const code = `${tag}CAP`.toUpperCase();
    await db.coupon.create({ data: { code, type: "FIXED", value: 100, maxUses: 1, perUserLimit: 1 } });
    couponCodes.push(code);
    const p = await makeProduct("cap", 10);
    const [a, b] = [await makeUser("cap-a"), await makeUser("cap-b")];
    const results = await Promise.allSettled([checkout(input(a, p.id, 1, { couponCode: code })), checkout(input(b, p.id, 1, { couponCode: code }))]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect((await db.coupon.findUniqueOrThrow({ where: { code } })).usedCount).toBe(1);
    expect((await db.product.findUniqueOrThrow({ where: { id: p.id } })).stock).toBe(9); // loser rolled back
  });
});

describe("order lifecycle", () => {
  it("only allows valid transitions", async () => {
    const p = await makeProduct("flow", 5);
    const u = await makeUser("flow");
    const { order } = await checkout(input(u, p.id, 1));
    await expect(changeStatus(order.id, "SHIPPED")).rejects.toMatchObject({ code: "INVALID_TRANSITION" });
    expect((await changeStatus(order.id, "CONFIRMED")).status).toBe("CONFIRMED");
    expect((await changeStatus(order.id, "SHIPPED")).status).toBe("SHIPPED");
    expect((await changeStatus(order.id, "DELIVERED")).status).toBe("DELIVERED");
    await expect(changeStatus(order.id, "CANCELLED")).rejects.toMatchObject({ code: "INVALID_TRANSITION" });
  });

  it("restocks and frees the coupon when an order is cancelled", async () => {
    const code = `${tag}CAN`.toUpperCase();
    await db.coupon.create({ data: { code, type: "FIXED", value: 100, perUserLimit: 1 } });
    couponCodes.push(code);
    const p = await makeProduct("cancel", 5);
    const u = await makeUser("cancel");
    const { order } = await checkout(input(u, p.id, 2, { couponCode: code }));
    expect((await db.product.findUniqueOrThrow({ where: { id: p.id } })).stock).toBe(3);
    await changeStatus(order.id, "CANCELLED");
    expect((await db.product.findUniqueOrThrow({ where: { id: p.id } })).stock).toBe(5);
    expect((await db.coupon.findUniqueOrThrow({ where: { code } })).usedCount).toBe(0);
  });
});

describe("payment callbacks", () => {
  it("is idempotent: a duplicate webhook delivery changes nothing", async () => {
    const p = await makeProduct("pay", 5);
    const u = await makeUser("pay");
    const { order } = await checkout(input(u, p.id, 1));
    const eventId = `evt_${tag}_1`;
    expect(await applyPaymentEvent(eventId, order.id, "payment.succeeded")).toEqual({ duplicate: false });
    expect(await applyPaymentEvent(eventId, order.id, "payment.succeeded")).toEqual({ duplicate: true });
    const after = await db.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(after).toMatchObject({ paymentStatus: "PAID", status: "CONFIRMED" });
    expect(await db.paymentEvent.count({ where: { orderId: order.id } })).toBe(1);
  });

  it("refuses to take payment for a cancelled order", async () => {
    const p = await makeProduct("pay-cancel", 5);
    const u = await makeUser("pay-cancel");
    const { order } = await checkout(input(u, p.id, 1));
    await changeStatus(order.id, "CANCELLED");
    await expect(applyPaymentEvent(`evt_${tag}_2`, order.id, "payment.succeeded")).rejects.toMatchObject({ code: "ORDER_CANCELLED" });
  });
});
