import { z } from "zod";
import { ApiError, bad, route } from "@/server/errors";
import { applyPaymentEvent } from "@/server/orders";
import { verifySignature } from "@/server/payments";

const body = z.object({ eventId: z.string().min(6).max(100), orderId: z.string().min(1), type: z.literal("payment.succeeded") });

/** Provider -> us. Signature checked on the raw body; duplicate deliveries return 200 and change nothing. */
export const POST = route(async (req: Request) => {
  const raw = await req.text();
  if (!verifySignature(raw, req.headers.get("x-signature"))) {
    throw new ApiError(401, "BAD_SIGNATURE", "Invalid webhook signature");
  }
  let parsed;
  try {
    parsed = body.parse(JSON.parse(raw));
  } catch {
    throw bad("Invalid webhook payload");
  }
  return applyPaymentEvent(parsed.eventId, parsed.orderId, parsed.type);
});
