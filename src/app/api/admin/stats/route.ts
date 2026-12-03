import { db } from "@/lib/db";
import { requireAdmin } from "@/server/auth";
import { route } from "@/server/errors";

export const GET = route(async () => {
  await requireAdmin();
  const since = new Date(Date.now() - 30 * 24 * 3600 * 1000);
  const days = 14;
  const dayStart = new Date(); dayStart.setHours(0, 0, 0, 0); dayStart.setDate(dayStart.getDate() - (days - 1));
  const [revenue, orders, customers, products, lowStock, byStatus, recent, paid] = await Promise.all([
    db.order.aggregate({ where: { paymentStatus: "PAID", status: { not: "CANCELLED" } }, _sum: { totalCents: true } }),
    db.order.count(),
    db.user.count({ where: { role: "CUSTOMER" } }),
    db.product.count({ where: { active: true } }),
    db.product.findMany({ where: { active: true, stock: { lte: 5 } }, orderBy: { stock: "asc" }, take: 8, select: { id: true, name: true, stock: true } }),
    db.order.groupBy({ by: ["status"], _count: true }),
    db.order.findMany({ where: { createdAt: { gte: since } }, orderBy: { createdAt: "desc" }, take: 6, select: { id: true, number: true, customerName: true, totalCents: true, status: true, createdAt: true } }),
    db.order.findMany({ where: { paymentStatus: "PAID", status: { not: "CANCELLED" }, createdAt: { gte: dayStart } }, select: { createdAt: true, totalCents: true } }),
  ]);
  // Revenue per day for the sparkline, zero-filled so the line has no gaps.
  const wk = (n: number) => new Date(Date.now() - n * 24 * 3600 * 1000);
  const [orders7, ordersPrev7, customers7, customersPrev7] = await Promise.all([
    db.order.count({ where: { createdAt: { gte: wk(7) } } }),
    db.order.count({ where: { createdAt: { gte: wk(14), lt: wk(7) } } }),
    db.user.count({ where: { role: "CUSTOMER", createdAt: { gte: wk(7) } } }),
    db.user.count({ where: { role: "CUSTOMER", createdAt: { gte: wk(14), lt: wk(7) } } }),
  ]);
  const daily = Array.from({ length: days }, (_, i) => {
    const d = new Date(dayStart); d.setDate(d.getDate() + i);
    const next = new Date(d); next.setDate(next.getDate() + 1);
    return { date: d.toISOString().slice(0, 10), cents: paid.filter((o) => o.createdAt >= d && o.createdAt < next).reduce((n, o) => n + o.totalCents, 0) };
  });
  return {
    revenueCents: revenue._sum.totalCents ?? 0,
    orders,
    customers,
    products,
    lowStock,
    byStatus: Object.fromEntries(byStatus.map((s) => [s.status, s._count])),
    recent,
    daily,
    trends: { orders: [orders7, ordersPrev7], customers: [customers7, customersPrev7] },
  };
});
