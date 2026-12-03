import { db } from "@/lib/db";
import { currentUser } from "@/server/auth";
import { parseJson, route } from "@/server/errors";
import { quote } from "@/server/pricing";
import { priceSchema } from "@/server/schemas";

/** Server-authoritative cart totals. The browser keeps only {productId, quantity}. */
export const POST = route(async (req: Request) => {
  const body = await parseJson(req, priceSchema);
  const user = await currentUser();
  return db.$transaction((tx) => quote(tx, body.items, body.couponCode, user?.id));
});
