"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { OrderLines, type OrderData, StatusBadge } from "@/components/order-view";
import { Badge, Button, EmptyState, ErrorBox, Input, Select } from "@/components/ui";
import { api, ClientApiError } from "@/lib/api";
import { fmt } from "@/lib/money";

type Page = { orders: OrderData[]; total: number; page: number; totalPages: number };
// Mirrors the server's transition table (the server is the authority and re-checks).
const NEXT: Record<OrderData["status"], OrderData["status"][]> = {
  PENDING: ["CONFIRMED", "CANCELLED"], CONFIRMED: ["SHIPPED", "CANCELLED"], SHIPPED: ["DELIVERED"], DELIVERED: [], CANCELLED: [],
};

function OrderRow({ o }: { o: OrderData }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const m = useMutation({
    mutationFn: (status: string) => api(`/api/admin/orders/${o.id}/status`, { method: "PATCH", json: { status } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-orders"] }); qc.invalidateQueries({ queryKey: ["admin-stats"] }); },
  });
  const err = m.error instanceof ClientApiError ? m.error.message : null;
  const a = o.shippingAddress;
  return (
    <li className="rounded-2xl border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <button className="text-left" onClick={() => setOpen(!open)} aria-expanded={open}>
          <p className="font-semibold">{o.number}</p>
          <p className="text-sm text-ink2">{o.customerName} · {new Date(o.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</p>
        </button>
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone={o.paymentStatus === "PAID" ? "ok" : "warn"}>{o.paymentStatus === "PAID" ? "Paid" : "Unpaid"}</Badge>
          <StatusBadge s={o.status} />
          <span className="w-20 text-right font-semibold">{fmt(o.totalCents)}</span>
        </div>
      </div>
      {open && (
        <div className="space-y-3 border-t border-line p-4">
          <OrderLines o={o} />
          <p className="text-sm text-ink2">Ship to: {a.line1}, {a.city}, {a.state} {a.postalCode} · {o.customerEmail}</p>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2 border-t border-line p-3">
        {NEXT[o.status].length === 0 ? <span className="px-2 text-sm text-ink2">No further actions</span> : NEXT[o.status].map((s) => (
          <Button key={s} variant={s === "CANCELLED" ? "secondary" : "primary"} className="min-h-10 px-4 text-sm" disabled={m.isPending}
            onClick={() => (s !== "CANCELLED" || confirm(`Cancel ${o.number}? Stock will be returned.`)) && m.mutate(s)}>
            {s === "CANCELLED" ? "Cancel order" : `Mark ${s.toLowerCase()}`}
          </Button>
        ))}
        {err && <span role="alert" className="text-sm text-bad">{err}</span>}
      </div>
    </li>
  );
}

export default function AdminOrders() {
  const [status, setStatus] = useState("");
  const [term, setTerm] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const list = useQuery({
    queryKey: ["admin-orders", status, term, page],
    queryFn: () => api<Page>(`/api/admin/orders?page=${page}${status ? `&status=${status}` : ""}${term ? `&q=${encodeURIComponent(term)}` : ""}`),
    placeholderData: (p) => p,
  });
  return (
    <div className="space-y-5">
      <h1 className="text-4xl">Orders</h1>
      <div className="flex flex-wrap gap-3">
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); setPage(1); setTerm(q.trim()); }}>
          <label><span className="sr-only">Search orders</span><Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Order #, name or email" className="w-64" /></label>
          <Button variant="secondary" type="submit">Search</Button>
        </form>
        <label><span className="sr-only">Filter by status</span>
          <Select value={status} onChange={(e) => { setPage(1); setStatus(e.target.value); }} className="w-auto">
            <option value="">All statuses</option>{["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"].map((s) => <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>)}
          </Select>
        </label>
      </div>
      {list.isError ? <ErrorBox message="Couldn't load orders." retry={() => list.refetch()} /> : !list.data ? <div className="skeleton h-72" /> : list.data.orders.length === 0 ? <EmptyState title="No orders match" /> : (
        <>
          <ul className="space-y-3">{list.data.orders.map((o) => <OrderRow key={o.id} o={o} />)}</ul>
          <div className="flex items-center justify-center gap-3">
            <Button variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <span className="text-sm text-ink2">Page {page} of {list.data.totalPages}</span>
            <Button variant="secondary" disabled={page >= list.data.totalPages} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        </>
      )}
    </div>
  );
}
