import type { Prisma, Coupon } from "@prisma/client";
import { FREE_SHIPPING_OVER_CENTS, SHIPPING_FLAT_CENTS } from "@/lib/money";
import { unprocessable } from "./errors";

type Tx = Prisma.TransactionClient;

export type CartLineInput = { productId: string; quantity: number };
export type PricedLine = {
  productId: string;
  name: string;
  slug: string;
  imageUrl: string;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
  stock: number;
};

/** Prices come from the DB, never from the client. */
export async function priceLines(tx: Tx, input: CartLineInput[]): Promise<PricedLine[]> {
  const merged = new Map<string, number>();
  for (const l of input) merged.set(l.productId, (merged.get(l.productId) ?? 0) + l.quantity);
  const products = await tx.product.findMany({
    where: { id: { in: [...merged.keys()] }, active: true },
  });
  const byId = new Map(products.map((p) => [p.id, p]));
  const lines: PricedLine[] = [];
  for (const [productId, quantity] of merged) {
    const p = byId.get(productId);
    if (!p) {
      throw unprocessable("PRODUCT_UNAVAILABLE", "An item in your cart is no longer available", { productId });
    }
    lines.push({
      productId,
      name: p.name,
      slug: p.slug,
      imageUrl: p.imageUrl,
      unitPriceCents: p.priceCents,
      quantity,
      lineTotalCents: p.priceCents * quantity,
      stock: p.stock,
    });
  }
  return lines;
}

export function couponProblem(c: Coupon | null, subtotal: number, userUses: number): string | null {
  if (!c || !c.active) return "That coupon code is not valid";
  if (c.expiresAt && c.expiresAt < new Date()) return "That coupon has expired";
  if (c.maxUses !== null && c.usedCount >= c.maxUses) return "That coupon has been fully redeemed";
  if (subtotal < c.minSubtotalCents) {
    return `Spend at least ₹${(c.minSubtotalCents / 100).toLocaleString("en-IN")} to use this coupon`;
  }
  if (userUses >= c.perUserLimit) return "You have already used this coupon";
  return null;
}

export function discountFor(c: Coupon, subtotal: number) {
  const raw = c.type === "PERCENT" ? Math.floor((subtotal * c.value) / 100) : c.value;
  return Math.min(raw, subtotal);
}

export function shippingFor(subtotalAfterDiscount: number) {
  return subtotalAfterDiscount === 0 || subtotalAfterDiscount >= FREE_SHIPPING_OVER_CENTS
    ? 0
    : SHIPPING_FLAT_CENTS;
}

export type Quote = {
  lines: PricedLine[];
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  totalCents: number;
  coupon: { code: string; description: string } | null;
  warnings: { productId: string; message: string }[];
};

export async function quote(
  tx: Tx,
  input: CartLineInput[],
  code?: string | null,
  userId?: string,
): Promise<Quote> {
  const lines = await priceLines(tx, input);
  const subtotalCents = lines.reduce((s, l) => s + l.lineTotalCents, 0);
  const warnings = lines
    .filter((l) => l.quantity > l.stock)
    .map((l) => ({
      productId: l.productId,
      message: l.stock === 0 ? `${l.name} is sold out` : `Only ${l.stock} of ${l.name} left`,
    }));

  let discountCents = 0;
  let coupon: Quote["coupon"] = null;
  if (code) {
    const c = await tx.coupon.findUnique({ where: { code: code.trim().toUpperCase() } });
    const uses = c && userId ? await tx.couponRedemption.count({ where: { couponId: c.id, userId } }) : 0;
    const problem = couponProblem(c, subtotalCents, uses);
    if (problem || !c) throw unprocessable("INVALID_COUPON", problem ?? "Invalid coupon");
    discountCents = discountFor(c, subtotalCents);
    coupon = { code: c.code, description: c.description };
  }
  const shippingCents = shippingFor(subtotalCents - discountCents);
  return {
    lines,
    subtotalCents,
    discountCents,
    shippingCents,
    totalCents: subtotalCents - discountCents + shippingCents,
    coupon,
    warnings,
  };
}
