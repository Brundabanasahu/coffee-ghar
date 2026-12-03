"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import { useCart } from "./cart-store";

export type QuoteLine = {
  productId: string;
  name: string;
  slug: string;
  imageUrl: string;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
  stock: number;
};
export type QuoteResult = {
  lines: QuoteLine[];
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  totalCents: number;
  coupon: { code: string; description: string } | null;
  warnings: { productId: string; message: string }[];
};

/** Asks the server to price the cart (and validate the coupon). */
export function useQuote(enabled = true) {
  const items = useCart((s) => s.items);
  const coupon = useCart((s) => s.coupon);
  return useQuery({
    queryKey: ["quote", items, coupon],
    enabled: enabled && items.length > 0,
    retry: false,
    placeholderData: (p) => p,
    queryFn: () => api<QuoteResult>("/api/cart/price", { method: "POST", json: { items, couponCode: coupon } }),
  });
}
