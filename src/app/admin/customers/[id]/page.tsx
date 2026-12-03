"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { StatusBadge, type OrderData } from "@/components/order-view";
import { Card, EmptyState, ErrorBox } from "@/components/ui";
import { api } from "@/lib/api";
import { fmt } from "@/lib/money";

export default function CustomerDetail() {
  const { id } = useParams<{ id: string }>();
  const q = useQuery({ queryKey: ["admin-customer", id], queryFn: () => api<{ customer: { name: string; email: string; createdAt: string; orders: OrderData[] } }>(`/api/admin/customers/${id}`), retry: false });
  if (q.isError) return <ErrorBox message="Customer not found." />;
  if (!q.data) return <div className="skeleton h-72" />;
  const c = q.data.customer;
  const spent = c.orders.filter((o) => o.status !== "CANCELLED").reduce((s, o) => s + o.totalCents, 0);
  return (
    <div className="space-y-5">
      <Link href="/admin/customers" className="text-sm font-semibold text-accent">← All customers</Link>
      <h1 className="text-4xl">{c.name}</h1>
      <p className="text-ink2">{c.email} · joined {new Date(c.createdAt).toLocaleDateString()} · {c.orders.length} orders · {fmt(spent)} spent</p>
      {c.orders.length === 0 ? <EmptyState title="No orders yet" /> : (
        <Card className="divide-y divide-line">
          {c.orders.map((o) => (
            <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div><p className="font-semibold">{o.number}</p><p className="text-sm text-ink2">{new Date(o.createdAt).toLocaleDateString()} · {o.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}</p></div>
              <div className="flex items-center gap-3"><StatusBadge s={o.status} /><span className="font-semibold">{fmt(o.totalCents)}</span></div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
