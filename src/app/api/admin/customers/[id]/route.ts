import { db } from "@/lib/db";
import { requireAdmin } from "@/server/auth";
import { notFound, route } from "@/server/errors";

export const GET = route(async (_req: Request, ctx: { params: Promise<{ id: string }> }) => {
  await requireAdmin();
  const { id } = await ctx.params;
  const customer = await db.user.findFirst({
    where: { id, role: "CUSTOMER" },
    select: { id: true, name: true, email: true, createdAt: true, orders: { orderBy: { createdAt: "desc" }, include: { items: true } } },
  });
  if (!customer) throw notFound("Customer not found");
  return { customer };
});
