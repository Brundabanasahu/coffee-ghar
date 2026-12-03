import { db } from "@/lib/db";
import { requireUser } from "@/server/auth";
import { notFound, route } from "@/server/errors";

export const GET = route(async (_req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const user = await requireUser();
  const { id } = await ctx.params;
  const order = await db.order.findFirst({
    where: { OR: [{ id }, { number: id }], ...(user.role === "ADMIN" ? {} : { userId: user.id }) },
    include: { items: true },
  });
  // Another customer's order looks exactly like a missing one.
  if (!order) throw notFound("Order not found");
  return { order };
});
