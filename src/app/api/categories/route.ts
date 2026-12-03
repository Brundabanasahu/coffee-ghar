import { db } from "@/lib/db";
import { route } from "@/server/errors";

export const GET = route(async () => {
  const categories = await db.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: { where: { active: true } } } } },
  });
  return { categories };
});
