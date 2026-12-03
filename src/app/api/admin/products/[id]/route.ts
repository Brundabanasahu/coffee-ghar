import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireAdmin } from "@/server/auth";
import { conflict, notFound, parseJson, route } from "@/server/errors";
import { productInput } from "@/server/schemas";

type Ctx = { params: Promise<{ id: string }> };

export const GET = route(async (_req: Request, ctx: Ctx) => {
  await requireAdmin();
  const { id } = await ctx.params;
  const product = await db.product.findUnique({ where: { id } });
  if (!product) throw notFound("Product not found");
  return { product };
});

export const PATCH = route(async (req: Request, ctx: Ctx) => {
  await requireAdmin();
  const { id } = await ctx.params;
  const data = await parseJson(req, productInput.partial());
  try {
    return { product: await db.product.update({ where: { id }, data }) };
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === "P2025") throw notFound("Product not found");
      if (e.code === "P2002") throw conflict("SLUG_TAKEN", "A product with this slug already exists");
    }
    throw e;
  }
});

/** Soft delete: past orders keep their product rows, so we deactivate instead of removing. */
export const DELETE = route(async (_req: Request, ctx: Ctx) => {
  await requireAdmin();
  const { id } = await ctx.params;
  try {
    return { product: await db.product.update({ where: { id }, data: { active: false, featured: false } }) };
  } catch {
    throw notFound("Product not found");
  }
});
