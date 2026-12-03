"use client";
import { ShoppingBag } from "lucide-react";
import { useToast } from "@/components/toast";
import { useCart } from "@/lib/cart-store";

/** One-tap add from a product tile. Stock cap and server re-pricing still apply at checkout. */
export function QuickAdd({ id, stock, name }: { id: string; stock: number; name: string }) {
  const add = useCart((s) => s.add);
  const inCart = useCart((s) => s.items.find((i) => i.productId === id)?.quantity ?? 0);
  const toast = useToast();
  const room = Math.min(stock, 20) - inCart;
  return (
    <button
      type="button"
      disabled={stock === 0 || room <= 0}
      onClick={() => {
        add(id, 1, stock);
        toast({ message: `${name} added to cart`, href: "/cart", action: "View cart" });
      }}
      className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#3a2217] px-4 text-[15px] font-semibold text-[#fbf3ea] transition hover:bg-[#2a1810] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
    >
      <ShoppingBag className="h-4 w-4" aria-hidden /> {stock === 0 ? "Sold out" : room <= 0 ? "Max in cart" : "Add to Cart"}
    </button>
  );
}
