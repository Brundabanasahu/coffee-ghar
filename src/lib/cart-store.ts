"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = { productId: string; quantity: number };

type CartState = {
  items: CartItem[];
  coupon: string | null;
  add: (productId: string, quantity?: number, max?: number) => void;
  setQty: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  setCoupon: (code: string | null) => void;
  clear: () => void;
};

/** The browser stores only ids and quantities. Prices/totals always come from the server. */
export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      coupon: null,
      add: (productId, quantity = 1, max = 20) =>
        set((s) => {
          const found = s.items.find((i) => i.productId === productId);
          const cap = Math.min(max, 20);
          return found
            ? { items: s.items.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(cap, i.quantity + quantity) } : i)) }
            : { items: [...s.items, { productId, quantity: Math.min(cap, quantity) }] };
        }),
      setQty: (productId, quantity) =>
        set((s) => ({
          items: s.items.map((i) => (i.productId === productId ? { ...i, quantity: Math.max(1, Math.min(20, quantity)) } : i)),
        })),
      remove: (productId) => set((s) => ({ items: s.items.filter((i) => i.productId !== productId) })),
      setCoupon: (coupon) => set({ coupon }),
      clear: () => set({ items: [], coupon: null }),
    }),
    { name: "coffee-ghar-cart", version: 1 },
  ),
);

export const cartCount = (items: CartItem[]) => items.reduce((n, i) => n + i.quantity, 0);
