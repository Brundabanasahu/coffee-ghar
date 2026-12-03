import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireAdmin } from "@/server/auth";
import { listProducts } from "@/server/catalog";
import { conflict, parseJson, route } from "@/server/errors";
import { productInput, productQuery } from "@/server/schemas";

export const GET = route(async (req: Request) => {
  await requireAdmin();
  const params = Object.fromEntries(new URL(req.url).searchParams);
  return listProducts(productQuery.parse({ pageSize: "20", sort: "newest", ...params }), { admin: true });
});

export const POST = route(async (req: Request) => {
  await requireAdmin();
  const data = await parseJson(req, productInput);
  try {
    const product = await db.product.create({ data });
    return Response.json({ product }, { status: 201 });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      throw conflict("SLUG_TAKEN", "A product with this slug already exists");
    }
    throw e;
  }
});
