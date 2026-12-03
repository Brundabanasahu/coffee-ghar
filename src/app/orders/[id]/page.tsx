"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { CheckoutSteps } from "@/components/checkout-steps";
import { OrderLines, type OrderData, StatusBadge, Timeline } from "@/components/order-view";
import { OrderSummary } from "@/components/order-summary";
import { Badge, Button, Card, EmptyState, ErrorBox, LinkButton } from "@/components/ui";
import { api, ClientApiError } from "@/lib/api";

function Inner() {
  const { id } = useParams<{ id: string }>();
  const placed = useSearchParams().get("placed") === "1";
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["order", id], queryFn: () => api<{ order: OrderData }>(`/api/orders/${id}`), retry: false });
  const refresh = () => { qc.invalidateQueries({ queryKey: ["order", id] }); qc.invalidateQueries({ queryKey: ["orders"] }); };
  const cancel = useMutation({ mutationFn: () => api(`/api/orders/${id}/cancel`, { method: "POST" }), onSuccess: refresh });
  const pay = useMutation({
    mutationFn: () => api(`/api/orders/${id}/pay`, { method: "POST", headers: { "Idempotency-Key": crypto.randomUUID() } }),
    onSuccess: refresh,
  });

  if (q.error instanceof ClientApiError && (q.error.status === 404 || q.error.status === 401)) {
    return <EmptyState title="Order not found" body="It may belong to another account." action={<LinkButton href="/orders">Your orders</LinkButton>} />;
  }
  if (q.isError) return <ErrorBox message="We couldn't load this order." retry={() => q.refetch()} />;
  if (!q.data) return <div className="skeleton h-96" />;
  const o = q.data.order;
  const a = o.shippingAddress;

  return (
    <div className="space-y-6">
      {placed && <CheckoutSteps current={2} />}
      {placed && (
        <div role="status" className="flex items-start gap-3 rounded-2xl border border-ok/40 bg-ok/10 p-5">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-ok" aria-hidden />
          <div>
            <h2 className="text-2xl">Thank you, {o.customerName.split(" ")[0]}! Your order is confirmed.</h2>
            <p className="mt-1 text-ink2">Order {o.number} was placed. (Demo store: no real payment was taken and nothing will ship.)</p>
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-4xl">Order {o.number}</h1>
        <StatusBadge s={o.status} />
        <Badge tone={o.paymentStatus === "PAID" ? "ok" : "warn"}>{o.paymentStatus === "PAID" ? "Paid (mock)" : "Unpaid"}</Badge>
      </div>
      <Card className="p-6"><Timeline status={o.status} /></Card>
      <div className="grid gap-6 md:grid-cols-[1fr_340px]">
        <Card className="p-6">
          <h2 className="text-xl">Items</h2>
          <OrderLines o={o} />
        </Card>
        <div className="space-y-6">
          <Card className="p-6"><h2 className="mb-3 text-xl">Totals</h2><OrderSummary t={{ ...o, coupon: o.couponCode ? { code: o.couponCode } : null }} /></Card>
          <Card className="p-6 text-[15px]">
            <h2 className="mb-2 text-xl">Ship to</h2>
            <p>{o.customerName}</p>
            <p className="text-ink2">{a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />{a.city}, {a.state} {a.postalCode}<br />{a.country}</p>
          </Card>
        </div>
      </div>
      {(cancel.isError || pay.isError) && <p role="alert" className="text-sm text-bad">{((cancel.error || pay.error) as Error).message}</p>}
      <div className="flex flex-wrap gap-3">
        {o.paymentStatus === "UNPAID" && o.status !== "CANCELLED" && <Button onClick={() => pay.mutate()} disabled={pay.isPending}>{pay.isPending ? "Processing…" : "Pay now (demo)"}</Button>}
        {o.status === "PENDING" && <Button variant="secondary" onClick={() => confirm("Cancel this order?") && cancel.mutate()} disabled={cancel.isPending}>Cancel order</Button>}
        <LinkButton href="/orders" variant="ghost">All orders</LinkButton>
      </div>
    </div>
  );
}

export default function OrderPage() {
  return <div className="py-8 sm:py-10"><Suspense><Inner /></Suspense></div>;
}
