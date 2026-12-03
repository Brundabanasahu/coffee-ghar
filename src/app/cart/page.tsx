"use client";
import { CheckoutSteps } from "@/components/checkout-steps";
import { Minus, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { OrderSummary } from "@/components/order-summary";
import { ProductImage } from "@/components/product-image";
import { Button, Card, EmptyState, ErrorBox, Input, LinkButton } from "@/components/ui";
import { ClientApiError } from "@/lib/api";
import { useCart } from "@/lib/cart-store";
import { fmt, FREE_SHIPPING_OVER_CENTS } from "@/lib/money";
import { useQuote } from "@/lib/use-quote";

export default function CartPage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { items, coupon, setQty, remove, setCoupon } = useCart();
  const quote = useQuote();
  const [code, setCode] = useState("");
  const err = quote.error instanceof ClientApiError ? quote.error : null;

  // A coupon the server rejects is dropped so the cart never gets stuck.
  useEffect(() => {
    if (err?.code === "INVALID_COUPON") setCoupon(null);
  }, [err, setCoupon]);

  if (!mounted) return <div className="py-10"><div className="skeleton h-64" /></div>;
  if (items.length === 0) {
    return (
      <div className="py-12">
        <h1 className="mb-6 text-4xl">Your cart</h1>
        <EmptyState title="Your cart is empty" body="Find something delicious and it will show up here." action={<LinkButton href="/products">Start shopping</LinkButton>} />
      </div>
    );
  }

  const q = quote.data;
  const warnById = new Map(q?.warnings.map((w) => [w.productId, w.message]));
  const blocked = (q?.warnings.length ?? 0) > 0;
  const toFree = q ? FREE_SHIPPING_OVER_CENTS - (q.subtotalCents - q.discountCents) : 0;

  return (
    <div className="py-8 sm:py-10">
      <CheckoutSteps current={0} />
      <h1 className="mt-4 text-4xl">Your cart</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          {err && err.code !== "INVALID_COUPON" && (
            <div className="mb-4">
              <ErrorBox message={err.message} retry={() => quote.refetch()} />
              {err.code === "PRODUCT_UNAVAILABLE" && (
                <Button variant="secondary" className="mx-auto mt-3 flex" onClick={() => useCart.getState().clear()}>Empty cart</Button>
              )}
            </div>
          )}
          {q && toFree > 0 && (
            <p className="mb-4 rounded-xl bg-accentsoft px-4 py-3 text-sm">Add <strong>{fmt(toFree)}</strong> more for free shipping.</p>
          )}
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
            {(q?.lines ?? items.map((i) => ({ ...i, name: "Loading…", slug: "", imageUrl: "", unitPriceCents: 0, lineTotalCents: 0, stock: 99 }))).map((l) => (
              <li key={l.productId} className="flex gap-4 p-4">
                <Link href={l.slug ? `/products/${l.slug}` : "#"} className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-surface2 sm:h-28 sm:w-28">
                  {l.imageUrl ? <ProductImage src={l.imageUrl} alt={l.name} sizes="112px" /> : <div className="skeleton h-full w-full" />}
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex justify-between gap-3">
                    <Link href={l.slug ? `/products/${l.slug}` : "#"} className="font-display text-lg leading-snug hover:underline">{l.name}</Link>
                    <p className="font-semibold">{q ? fmt(l.lineTotalCents) : ""}</p>
                  </div>
                  {q && <p className="text-sm text-ink2">{fmt(l.unitPriceCents)} each</p>}
                  {warnById.get(l.productId) && <p role="alert" className="mt-1 text-sm font-medium text-bad">{warnById.get(l.productId)}</p>}
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <div className="flex items-center rounded-full border border-line" role="group" aria-label={`Quantity for ${l.name}`}>
                      <button className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface2 disabled:opacity-40" disabled={l.quantity <= 1} onClick={() => setQty(l.productId, l.quantity - 1)} aria-label="Decrease quantity"><Minus className="h-4 w-4" aria-hidden /></button>
                      <span className="w-9 text-center text-sm font-semibold">{l.quantity}</span>
                      <button className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface2 disabled:opacity-40" disabled={l.quantity >= Math.min(20, l.stock || 20)} onClick={() => setQty(l.productId, l.quantity + 1)} aria-label="Increase quantity"><Plus className="h-4 w-4" aria-hidden /></button>
                    </div>
                    <button className="flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm text-ink2 hover:bg-surface2 hover:text-bad" onClick={() => remove(l.productId)}>
                      <Trash2 className="h-4 w-4" aria-hidden /> Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <aside>
          <Card className="space-y-5 p-5 lg:sticky lg:top-32">
            <h2 className="text-xl">Order summary</h2>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (code.trim()) { setCoupon(code.trim().toUpperCase()); setCode(""); }
              }}
            >
              <label className="flex-1"><span className="sr-only">Coupon code</span><Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Coupon code" /></label>
              <Button variant="secondary" type="submit">Apply</Button>
            </form>
            {err?.code === "INVALID_COUPON" && <p role="alert" className="-mt-2 text-sm text-bad">{err.message}</p>}
            {coupon && q?.coupon && (
              <p className="-mt-2 flex items-center justify-between text-sm text-ok">
                <span>“{q.coupon.code}” applied: {q.coupon.description}</span>
                <button className="font-semibold underline" onClick={() => setCoupon(null)}>Remove</button>
              </p>
            )}
            {q ? <OrderSummary t={q} /> : <div className="skeleton h-28" />}
            {blocked ? (
              <p role="alert" className="text-sm text-bad">Update the items marked above to continue.</p>
            ) : (
              <LinkButton href="/checkout" className="w-full">Checkout</LinkButton>
            )}
            <p className="text-center text-xs text-ink2">Prices and stock are confirmed by our server at checkout.</p>
          </Card>
        </aside>
      </div>
    </div>
  );
}
