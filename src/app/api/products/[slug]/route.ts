import { db } from "@/lib/db";
import { notFound, route } from "@/server/errors";

export const GET = route(async (_req: Request, ctx: { params: Promise<{ slug: string }> }) => {
  const { slug } = await ctx.params;
  const product = await db.product.findFirst({
    where: { slug, active: true },
    include: { category: { select: { slug: true, name: true } } },
  });
  if (!product) throw notFound("Product not found");
  const related = await db.product.findMany({
    where: { categoryId: product.categoryId, active: true, id: { not: product.id } },
    take: 4,
    orderBy: { featured: "desc" },
  });
  return { product, related };
});
