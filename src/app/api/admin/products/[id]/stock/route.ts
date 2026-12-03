import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/server/auth";
import { notFound, parseJson, route, unprocessable } from "@/server/errors";

// Either set an absolute level, or apply a relative adjustment (safe under concurrent buyers).
const body = z.union([
  z.object({ set: z.number().int().min(0).max(100_000) }),
  z.object({ delta: z.number().int().min(-100_000).max(100_000) }),
]);

export const PATCH = route(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  await requireAdmin();
  const { id } = await ctx.params;
  const b = await parseJson(req, body);
  if ("set" in b) {
    const res = await db.product.updateMany({ where: { id }, data: { stock: b.set } });
    if (res.count === 0) throw notFound("Product not found");
  } else {
    // Atomic relative update; refuses to go below zero.
    const res = await db.product.updateMany({
      where: { id, stock: { gte: b.delta < 0 ? -b.delta : 0 } },
      data: { stock: { increment: b.delta } },
    });
    if (res.count === 0) {
      if (!(await db.product.findUnique({ where: { id }, select: { id: true } }))) throw notFound("Product not found");
      throw unprocessable("NEGATIVE_STOCK", "Stock cannot go below zero");
    }
  }
  return { product: await db.product.findUniqueOrThrow({ where: { id }, select: { id: true, name: true, stock: true } }) };
});
