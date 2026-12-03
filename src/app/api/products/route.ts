import { listProducts } from "@/server/catalog";
import { route } from "@/server/errors";
import { productQuery } from "@/server/schemas";

export const GET = route(async (req: Request) => {
  const params = Object.fromEntries(new URL(req.url).searchParams);
  return listProducts(productQuery.parse(params));
});
