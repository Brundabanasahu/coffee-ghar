import { createHmac, timingSafeEqual } from "node:crypto";

const secret = () => process.env.PAYMENT_WEBHOOK_SECRET ?? process.env.AUTH_SECRET ?? "";

/** MOCK payment provider: signs webhook bodies exactly as a real provider would. */
export const sign = (rawBody: string) => createHmac("sha256", secret()).update(rawBody).digest("hex");

export function verifySignature(rawBody: string, signature: string | null) {
  if (!signature) return false;
  const a = Buffer.from(sign(rawBody));
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}
