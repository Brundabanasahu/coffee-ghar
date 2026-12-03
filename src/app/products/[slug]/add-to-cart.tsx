"use client";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui";
import { useToast } from "@/components/toast";
import { fmt } from "@/lib/money";
import { useCart } from "@/lib/cart-store";

export function AddToCart({ productId, stock, name, priceCents }: { productId: string; stock: number; name: string; priceCents: number }) {
  const toast = useToast();
  const add = useCart((s) => s.add);
  const inCart = useCart((s) => s.items.find((i) => i.productId === productId)?.quantity ?? 0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const room = Math.max(0, Math.min(stock, 20) - inCart);

  if (stock === 0) {
    return <Button disabled className="mt-8 w-full sm:w-auto">Sold out</Button>;
  }
  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-full border border-line bg-surface" role="group" aria-label="Quantity">
          <button className="grid h-11 w-11 place-items-center rounded-full hover:bg-surface2 disabled:opacity-40" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity">
            <Minus className="h-4 w-4" aria-hidden />
          </button>
          <span className="w-10 text-center font-semibold" aria-live="polite">{Math.min(qty, Math.max(room, 1))}</span>
          <button className="grid h-11 w-11 place-items-center rounded-full hover:bg-surface2 disabled:opacity-40" onClick={() => setQty((q) => Math.min(room, q + 1))} disabled={qty >= room} aria-label="Increase quantity">
            <Plus className="h-4 w-4" aria-hidden />
          </button>
        </div>
        <Button
          className="flex-1 sm:flex-none sm:px-8"
          disabled={room === 0}
          onClick={() => {
            add(productId, Math.min(qty, room), stock);
            toast({ message: `${name} added to cart`, href: "/cart", action: "View cart" });
            setAdded(true);
            setQty(1);
            setTimeout(() => setAdded(false), 2500);
          }}
        >
          <ShoppingBag className="h-4 w-4" aria-hidden /> {room === 0 ? "Max quantity in cart" : "Add to cart"}
        </Button>
      </div>
      {/* Sticky bar for phones: the primary action is always one thumb away. */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-bg/95 px-4 py-3 backdrop-blur md:hidden">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-ink2">{name}</p>
          <p className="font-semibold">{fmt(priceCents)}</p>
        </div>
        <Button
          disabled={room === 0}
          onClick={() => {
            add(productId, 1, stock);
            toast({ message: `${name} added to cart`, href: "/cart", action: "View cart" });
          }}
        >
          <ShoppingBag className="h-4 w-4" aria-hidden /> {room === 0 ? "In cart" : "Add to cart"}
        </Button>
      </div>
      <p className="mt-3 min-h-6 text-sm" role="status">
        {added && (
          <span className="text-ok">
            Added {name} to your cart. <Link href="/cart" className="font-semibold underline">View cart</Link>
          </span>
        )}
      </p>
    </div>
  );
}
