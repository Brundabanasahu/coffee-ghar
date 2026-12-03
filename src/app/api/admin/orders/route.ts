import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireAdmin } from "@/server/auth";
import { route } from "@/server/errors";
import { orderStatus } from "@/server/schemas";

const q = z.object({
  status: orderStatus.optional(),
  q: z.string().trim().max(80).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});

export const GET = route(async (req: Request) => {
  await requireAdmin();
  const p = q.parse(Object.fromEntries(new URL(req.url).searchParams));
  const where: Prisma.OrderWhereInput = {
    ...(p.status ? { status: p.status } : {}),
    ...(p.q
      ? { OR: [{ number: { contains: p.q, mode: "insensitive" } }, { customerEmail: { contains: p.q, mode: "insensitive" } }, { customerName: { contains: p.q, mode: "insensitive" } }] }
      : {}),
  };
  const [total, orders] = await Promise.all([
    db.order.count({ where }),
    db.order.findMany({ where, orderBy: { createdAt: "desc" }, skip: (p.page - 1) * p.pageSize, take: p.pageSize, include: { items: true } }),
  ]);
  return { orders, total, page: p.page, totalPages: Math.max(1, Math.ceil(total / p.pageSize)) };
});
