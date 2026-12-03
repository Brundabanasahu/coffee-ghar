"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { type OrderData, StatusBadge } from "@/components/order-view";
import { EmptyState, ErrorBox, LinkButton } from "@/components/ui";
import { api, ClientApiError } from "@/lib/api";
import { fmt } from "@/lib/money";

export default function OrdersPage() {
  const q = useQuery({ queryKey: ["orders"], queryFn: () => api<{ orders: OrderData[] }>("/api/orders"), retry: false });
  const unauth = q.error instanceof ClientApiError && q.error.status === 401;

  return (
    <div className="py-8 sm:py-10">
      <h1 className="text-4xl">Your orders</h1>
      <div className="mt-6">
        {unauth ? (
          <EmptyState title="Sign in to see your orders" action={<LinkButton href="/login?next=/orders">Sign in</LinkButton>} />
        ) : q.isError ? (
          <ErrorBox message="We couldn't load your orders." retry={() => q.refetch()} />
        ) : !q.data ? (
          <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-24" />)}</div>
        ) : q.data.orders.length === 0 ? (
          <EmptyState title="No orders yet" body="When you place an order, you'll find it here." action={<LinkButton href="/products">Start shopping</LinkButton>} />
        ) : (
          <ul className="space-y-3">
            {q.data.orders.map((o) => (
              <li key={o.id}>
                <Link href={`/orders/${o.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-5 transition hover:border-accent">
                  <div>
                    <p className="font-semibold">{o.number}</p>
                    <p className="text-sm text-ink2">{new Date(o.createdAt).toLocaleDateString(undefined, { dateStyle: "medium" })} · {o.items.reduce((n, i) => n + i.quantity, 0)} items</p>
                  </div>
                  <div className="flex items-center gap-4"><StatusBadge s={o.status} /><span className="font-semibold">{fmt(o.totalCents)}</span></div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
