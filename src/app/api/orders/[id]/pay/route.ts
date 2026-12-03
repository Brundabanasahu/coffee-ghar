import { db } from "@/lib/db";
import { requireUser } from "@/server/auth";
import { bad, notFound, route } from "@/server/errors";
import { applyPaymentEvent } from "@/server/orders";

/**
 * MOCK PAYMENT - no real card is ever collected. It simulates the provider
 * calling our webhook handler. The attempt id makes double-clicks idempotent.
 */
export const POST = route(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const user = await requireUser();
  const { id } = await ctx.params;
  const attempt = req.headers.get("idempotency-key");
  if (!attempt) throw bad("Send an Idempotency-Key header");
  const order = await db.order.findFirst({ where: { id, userId: user.id } });
  if (!order) throw notFound("Order not found");
  const result = await applyPaymentEvent(`mock_evt_${id}_${attempt}`, id, "payment.succeeded");
  const fresh = await db.order.findUniqueOrThrow({ where: { id }, include: { items: true } });
  return { order: fresh, duplicate: result.duplicate };
});
