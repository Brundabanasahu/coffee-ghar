import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import type { z } from "zod";
import type { productQuery } from "./schemas";

type Q = z.infer<typeof productQuery>;

const orderBy = (sort: Q["sort"]): Prisma.ProductOrderByWithRelationInput[] => {
  switch (sort) {
    case "newest":
      return [{ createdAt: "desc" }];
    case "price-asc":
      return [{ priceCents: "asc" }, { id: "asc" }];
    case "price-desc":
      return [{ priceCents: "desc" }, { id: "asc" }];
    case "name":
      return [{ name: "asc" }];
    default:
      return [{ featured: "desc" }, { createdAt: "desc" }, { id: "asc" }];
  }
};

export async function listProducts(q: Q, opts: { admin?: boolean } = {}) {
  const where: Prisma.ProductWhereInput = {
    ...(opts.admin ? {} : { active: true }),
    ...(q.category ? { category: { slug: q.category } } : {}),
    ...(q.inStock === "true" ? { stock: { gt: 0 } } : {}),
    ...(q.q
      ? {
          OR: [
            { name: { contains: q.q, mode: "insensitive" } },
            { description: { contains: q.q, mode: "insensitive" } },
          ],
        }
      : {}),
  };
  const [total, items] = await Promise.all([
    db.product.count({ where }),
    db.product.findMany({
      where,
      orderBy: orderBy(q.sort),
      skip: (q.page - 1) * q.pageSize,
      take: q.pageSize,
      include: { category: { select: { slug: true, name: true } } },
    }),
  ]);
  return { items, total, page: q.page, pageSize: q.pageSize, totalPages: Math.max(1, Math.ceil(total / q.pageSize)) };
}
