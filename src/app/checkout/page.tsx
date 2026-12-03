"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CheckoutSteps } from "@/components/checkout-steps";
import { OrderSummary } from "@/components/order-summary";
import { Button, Card, EmptyState, ErrorBox, Field, Input, LinkButton } from "@/components/ui";
import { api, ClientApiError } from "@/lib/api";
import { useCart } from "@/lib/cart-store";
import { deliveryRange, stateFromPin } from "@/lib/format";
import { fmt } from "@/lib/money";
import { useQuote } from "@/lib/use-quote";

type Me = { user: { name: string; email: string } | null };
type Order = { id: string; number: string };
const empty = { customerName: "", customerEmail: "", line1: "", line2: "", city: "", state: "", postalCode: "", country: "India" };

export default function CheckoutPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const items = useCart((s) => s.items);
  const coupon = useCart((s) => s.coupon);
  const me = useQuery({ queryKey: ["me"], queryFn: () => api<Me>("/api/auth/me") });
  const quote = useQuote(!!me.data?.user);
  const [f, setF] = useState(empty);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const prefilled = useRef(false);
  // One key per checkout attempt: retries and double-clicks can never create two orders.
  const idemKey = useRef<string>("");
  const payKey = useRef<string>("");
  if (!idemKey.current && typeof crypto !== "undefined") {
    idemKey.current = crypto.randomUUID();
    payKey.current = crypto.randomUUID();
  }

  useEffect(() => {
    const u = me.data?.user;
    if (u && !prefilled.current) {
      prefilled.current = true;
      setF((p) => ({ ...p, customerName: u.name, customerEmail: u.email }));
    }
  }, [me.data]);

  const place = useMutation({
    mutationFn: async () => {
      const { order } = await api<{ order: Order }>("/api/checkout", {
        method: "POST",
        headers: { "Idempotency-Key": idemKey.current },
        json: {
          customerName: f.customerName,
          customerEmail: f.customerEmail,
          address: { line1: f.line1, line2: f.line2 || undefined, city: f.city, state: f.state, postalCode: f.postalCode, country: f.country },
          items,
          couponCode: coupon,
        },
      });
      // MOCK payment: the server records a "payment.succeeded" event (idempotent).
      await api(`/api/orders/${order.id}/pay`, { method: "POST", headers: { "Idempotency-Key": payKey.current } });
      return order;
    },
    onSuccess: (order) => {
      useCart.getState().clear();
      qc.invalidateQueries({ queryKey: ["orders"] });
      router.push(`/orders/${order.id}?placed=1`);
    },
    onError: (e) => {
      if (e instanceof ClientApiError && e.details) {
        setFieldErrors(Object.fromEntries(e.details.map((d) => [d.path.replace("address.", ""), d.message])));
      }
    },
  });

  if (!mounted || me.isLoading) return <div className="py-10"><div className="skeleton h-96" /></div>;
  if (items.length === 0) {
    return <div className="py-12"><EmptyState title="Nothing to check out" body="Your cart is empty." action={<LinkButton href="/products">Browse products</LinkButton>} /></div>;
  }
  if (!me.data?.user) {
    return (
      <div className="py-12">
        <EmptyState
          title="Sign in to check out"
          body="Create an account or sign in so we can save your order history. Your cart will be waiting."
          action={<div className="flex gap-3"><LinkButton href="/login?next=/checkout">Sign in</LinkButton><LinkButton href="/register?next=/checkout" variant="secondary">Create account</LinkButton></div>}
        />
      </div>
    );
  }

  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = k === "postalCode" ? e.target.value.replace(/\D/g, "").slice(0, 6) : e.target.value;
    // A valid PIN fills the state for the shopper, but never overwrites something they typed.
    setF((p) => ({ ...p, [k]: value, ...(k === "postalCode" && !p.state ? { state: stateFromPin(value) ?? "" } : {}) }));
    setFieldErrors((p) => ({ ...p, [k]: "" }));
  };
  const q = quote.data;
  const perr = place.error instanceof ClientApiError ? place.error : null;
  const stockProblem = (q?.warnings.length ?? 0) > 0;

  return (
    <div className="py-8 sm:py-10">
      <CheckoutSteps current={1} />
      <h1 className="mt-4 text-4xl">Checkout</h1>
      <form
        className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]"
        onSubmit={(e) => { e.preventDefault(); setFieldErrors({}); place.mutate(); }}
        noValidate
      >
        <div className="space-y-6">
          <Card className="space-y-4 p-5 sm:p-6">
            <h2 className="text-xl">Contact</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" error={fieldErrors.customerName}><Input autoComplete="name" required value={f.customerName} onChange={set("customerName")} /></Field>
              <Field label="Email" error={fieldErrors.customerEmail}><Input type="email" autoComplete="email" required value={f.customerEmail} onChange={set("customerEmail")} /></Field>
            </div>
          </Card>
          <Card className="space-y-4 p-5 sm:p-6">
            <h2 className="text-xl">Shipping address</h2>
            <Field label="Address" error={fieldErrors.line1}><Input autoComplete="address-line1" required value={f.line1} onChange={set("line1")} /></Field>
            <Field label="Apartment, suite (optional)"><Input autoComplete="address-line2" value={f.line2} onChange={set("line2")} /></Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="City" error={fieldErrors.city}><Input autoComplete="address-level2" required value={f.city} onChange={set("city")} /></Field>
              <Field label="State" error={fieldErrors.state}><Input autoComplete="address-level1" required value={f.state} onChange={set("state")} /></Field>
              <Field label="PIN code" error={fieldErrors.postalCode} hint={f.postalCode.length === 6 && deliveryRange(f.postalCode) ? `Estimated delivery ${deliveryRange(f.postalCode)}` : "6 digits, we will fill the state"}><Input autoComplete="postal-code" inputMode="numeric" maxLength={6} required value={f.postalCode} onChange={set("postalCode")} /></Field>
            </div>
            <Field label="Country"><Input autoComplete="country-name" required value={f.country} onChange={set("country")} /></Field>
          </Card>
          <Card className="space-y-3 p-5 sm:p-6">
            <h2 className="text-xl">Payment</h2>
            <div className="rounded-xl border border-warn/40 bg-warn/10 p-4 text-sm">
              <p className="font-semibold text-warn">Demo payment: no real card is used</p>
              <p className="mt-1 text-ink2">Pressing “Place order” simulates a successful payment from a mock provider. Never enter real card details anywhere in this demo.</p>
            </div>
          </Card>
        </div>

        <aside>
          <Card className="space-y-4 p-5 lg:sticky lg:top-32">
            <h2 className="text-xl">Order summary</h2>
            {q ? (
              <>
                <ul className="space-y-3 text-sm">
                  {q.lines.map((l) => (
                    <li key={l.productId} className="flex justify-between gap-3">
                      <span>{l.name} <span className="text-ink2">× {l.quantity}</span></span>
                      <span>{fmt(l.lineTotalCents)}</span>
                    </li>
                  ))}
                </ul>
                <OrderSummary t={q} />
              </>
            ) : quote.isError ? (
              <ErrorBox message={quote.error instanceof Error ? quote.error.message : "Couldn't price your cart"} retry={() => quote.refetch()} />
            ) : (
              <div className="skeleton h-40" />
            )}
            {stockProblem && <p role="alert" className="text-sm text-bad">Some items changed. <Link href="/cart" className="font-semibold underline">Review your cart</Link>.</p>}
            {perr && !perr.details && (
              <div role="alert" className="rounded-xl border border-bad/40 bg-bad/10 p-3 text-sm text-bad">
                {perr.message} {(perr.code === "OUT_OF_STOCK" || perr.code === "INVALID_COUPON") && <Link href="/cart" className="font-semibold underline">Back to cart</Link>}
              </div>
            )}
            {perr?.details && <p role="alert" className="text-sm text-bad">Please fix the highlighted fields.</p>}
            <Button type="submit" className="w-full" disabled={place.isPending || !q || stockProblem}>
              {place.isPending ? "Placing order…" : `Place order${q ? ` · ${fmt(q.totalCents)}` : ""}`}
            </Button>
          </Card>
        </aside>
      </form>
    </div>
  );
}
