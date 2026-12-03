"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Badge, Button, ErrorBox, Input } from "@/components/ui";
import { api, ClientApiError } from "@/lib/api";

type P = { id: string; name: string; stock: number; active: boolean };
type Page = { items: P[]; totalPages: number; total: number };

function Row({ p }: { p: P }) {
  const qc = useQueryClient();
  const [val, setVal] = useState(String(p.stock));
  const m = useMutation({
    mutationFn: (b: { set: number } | { delta: number }) => api<{ product: { stock: number } }>(`/api/admin/products/${p.id}/stock`, { method: "PATCH", json: b }),
    onSuccess: (r) => { setVal(String(r.product.stock)); qc.invalidateQueries({ queryKey: ["admin-inventory"] }); qc.invalidateQueries({ queryKey: ["admin-stats"] }); },
  });
  const err = m.error instanceof ClientApiError ? m.error.message : null;
  const n = Number(val);
  return (
    <tr>
      <td className="p-4 font-medium">{p.name} {!p.active && <Badge>Inactive</Badge>}</td>
      <td className="w-44">
        <span className={p.stock === 0 ? "font-semibold text-bad" : p.stock <= 5 ? "font-semibold text-warn" : "font-semibold"}>{p.stock}</span>
        <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-surface2" aria-hidden>
          <span className={`block h-full rounded-full transition-all duration-500 ${p.stock === 0 ? "bg-bad" : p.stock <= 5 ? "bg-warn" : "bg-ok"}`} style={{ width: `${Math.max(p.stock === 0 ? 0 : 4, Math.min(100, (p.stock / 100) * 100))}%` }} />
        </span>
      </td>
      <td className="py-2">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" className="min-w-11 px-3" onClick={() => m.mutate({ delta: -1 })} disabled={m.isPending || p.stock === 0} aria-label={`Remove one ${p.name}`}>−1</Button>
          <Button variant="secondary" className="min-w-11 px-3" onClick={() => m.mutate({ delta: 1 })} disabled={m.isPending} aria-label={`Add one ${p.name}`}>+1</Button>
          <Button variant="secondary" className="px-3" onClick={() => m.mutate({ delta: 10 })} disabled={m.isPending}>+10</Button>
          <label className="flex items-center gap-2"><span className="sr-only">Set stock for {p.name}</span><Input className="w-24" inputMode="numeric" value={val} onChange={(e) => setVal(e.target.value)} /></label>
          <Button className="px-4" onClick={() => m.mutate({ set: n })} disabled={m.isPending || !Number.isInteger(n) || n < 0 || n === p.stock}>Set</Button>
        </div>
        {err && <p role="alert" className="mt-1 text-sm text-bad">{err}</p>}
      </td>
    </tr>
  );
}

export default function Inventory() {
  const [page, setPage] = useState(1);
  const [low, setLow] = useState(false);
  const q = useQuery({
    queryKey: ["admin-inventory", page],
    queryFn: () => api<Page>(`/api/admin/products?page=${page}&pageSize=20&sort=name`),
    placeholderData: (p) => p,
  });
  const items = q.data?.items.filter((p) => !low || p.stock <= 5);
  return (
    <div className="space-y-5">
      <h1 className="text-4xl">Inventory</h1>
      <label className="flex min-h-10 items-center gap-3 text-[15px]"><input type="checkbox" className="h-5 w-5 accent-[var(--accent)]" checked={low} onChange={(e) => setLow(e.target.checked)} /> Show low stock only (5 or fewer)</label>
      {q.isError ? <ErrorBox message="Couldn't load inventory." retry={() => q.refetch()} /> : !items ? <div className="skeleton h-72" /> : (
        <>
          <div className="glass overflow-x-auto rounded-2xl">
            <table className="w-full min-w-[680px] text-left text-[15px]">
              <thead className="border-b border-line text-sm text-ink2"><tr><th className="p-4">Product</th><th>In stock</th><th>Adjust</th></tr></thead>
              <tbody className="stagger divide-y divide-line">{items.map((p) => <Row key={p.id} p={p} />)}{items.length === 0 && <tr><td colSpan={3} className="p-6 text-center text-ink2">Nothing low on this page.</td></tr>}</tbody>
            </table>
          </div>
          <div className="flex items-center justify-center gap-3">
            <Button variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <span className="text-sm text-ink2">Page {page} of {q.data?.totalPages}</span>
            <Button variant="secondary" disabled={page >= (q.data?.totalPages ?? 1)} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        </>
      )}
    </div>
  );
}
