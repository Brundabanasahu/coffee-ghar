import { requireUser } from "@/server/auth";
import { bad, parseJson, route } from "@/server/errors";
import { checkout } from "@/server/orders";
import { checkoutSchema } from "@/server/schemas";

export const POST = route(async (req: Request) => {
  const user = await requireUser();
  const key = req.headers.get("idempotency-key");
  if (!key || key.length < 8 || key.length > 100) {
    throw bad("Send an Idempotency-Key header (8-100 chars) so retries never create duplicate orders");
  }
  const body = await parseJson(req, checkoutSchema);
  const { order, replayed } = await checkout({
    userId: user.id,
    customerName: body.customerName,
    customerEmail: body.customerEmail,
    address: body.address,
    items: body.items,
    couponCode: body.couponCode,
    idempotencyKey: key,
  });
  return Response.json({ order, replayed }, { status: replayed ? 200 : 201 });
});
