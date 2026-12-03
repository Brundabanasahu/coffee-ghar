import { db } from "@/lib/db";
import { requireAdmin } from "@/server/auth";
import { route } from "@/server/errors";

export const GET = route(async () => {
  await requireAdmin();
  const since = new Date(Date.now() - 30 * 24 * 3600 * 1000);
  const [revenue, orders, customers, products, lowStock, byStatus, recent] = await Promise.all([
    db.order.aggregate({ where: { paymentStatus: "PAID", status: { not: "CANCELLED" } }, _sum: { totalCents: true } }),
    db.order.count(),
    db.user.count({ where: { role: "CUSTOMER" } }),
    db.product.count({ where: { active: true } }),
    db.product.findMany({ where: { active: true, stock: { lte: 5 } }, orderBy: { stock: "asc" }, take: 8, select: { id: true, name: true, stock: true } }),
    db.order.groupBy({ by: ["status"], _count: true }),
    db.order.findMany({ where: { createdAt: { gte: since } }, orderBy: { createdAt: "desc" }, take: 6, select: { id: true, number: true, customerName: true, totalCents: true, status: true, createdAt: true } }),
  ]);
  return {
    revenueCents: revenue._sum.totalCents ?? 0,
    orders,
    customers,
    products,
    lowStock,
    byStatus: Object.fromEntries(byStatus.map((s) => [s.status, s._count])),
    recent,
  };
});
