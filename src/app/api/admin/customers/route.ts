import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/server/auth";
import { route } from "@/server/errors";

const q = z.object({
  q: z.string().trim().max(80).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});

export const GET = route(async (req: Request) => {
  await requireAdmin();
  const p = q.parse(Object.fromEntries(new URL(req.url).searchParams));
  const where = {
    role: "CUSTOMER" as const,
    ...(p.q ? { OR: [{ name: { contains: p.q, mode: "insensitive" as const } }, { email: { contains: p.q, mode: "insensitive" as const } }] } : {}),
  };
  const [total, users] = await Promise.all([
    db.user.count({ where }),
    db.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (p.page - 1) * p.pageSize,
      take: p.pageSize,
      select: { id: true, name: true, email: true, createdAt: true, _count: { select: { orders: true } }, orders: { where: { status: { not: "CANCELLED" } }, select: { totalCents: true } } },
    }),
  ]);
  const customers = users.map(({ orders, ...u }) => ({ ...u, orderCount: u._count.orders, spentCents: orders.reduce((s, o) => s + o.totalCents, 0) }));
  return { customers, total, page: p.page, totalPages: Math.max(1, Math.ceil(total / p.pageSize)) };
});
