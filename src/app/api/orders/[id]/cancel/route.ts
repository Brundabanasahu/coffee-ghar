import { db } from "@/lib/db";
import { requireUser } from "@/server/auth";
import { notFound, route, unprocessable } from "@/server/errors";
import { changeStatus } from "@/server/orders";

/** Customers may cancel their own order only while it is still PENDING. */
export const POST = route(async (_req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const user = await requireUser();
  const { id } = await ctx.params;
  const order = await db.order.findFirst({ where: { id, userId: user.id } });
  if (!order) throw notFound("Order not found");
  if (order.status !== "PENDING") {
    throw unprocessable("INVALID_TRANSITION", "Only pending orders can be cancelled. Contact support for help.");
  }
  return { order: await changeStatus(id, "CANCELLED") };
});
