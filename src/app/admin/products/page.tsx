"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { Badge, Button, EmptyState, ErrorBox, Input, LinkButton } from "@/components/ui";
import { api } from "@/lib/api";
import { fmt } from "@/lib/money";

type P = { id: string; name: string; slug: string; priceCents: number; stock: number; active: boolean; featured: boolean; category: { name: string } };
type Page = { items: P[]; total: number; totalPages: number };

export default function AdminProducts() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [page, setPage] = useState(1);
  const list = useQuery({
    queryKey: ["admin-products", term, page],
    queryFn: () => api<Page>(`/api/admin/products?page=${page}&pageSize=15${term ? `&q=${encodeURIComponent(term)}` : ""}`),
    placeholderData: (p) => p,
  });
  const toggle = useMutation({
    mutationFn: (p: P) => (p.active ? api(`/api/admin/products/${p.id}`, { method: "DELETE" }) : api(`/api/admin/products/${p.id}`, { method: "PATCH", json: { active: true } })),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-products"] }),
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl">Products</h1>
        <LinkButton href="/admin/products/new">New product</LinkButton>
      </div>
      <form className="flex max-w-md gap-2" onSubmit={(e) => { e.preventDefault(); setPage(1); setTerm(q.trim()); }}>
        <label className="flex-1"><span className="sr-only">Search products</span><Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" /></label>
        <Button variant="secondary" type="submit">Search</Button>
      </form>
      {list.isError ? <ErrorBox message="Couldn't load products." retry={() => list.refetch()} /> : !list.data ? (
        <div className="skeleton h-72" />
      ) : list.data.items.length === 0 ? (
        <EmptyState title="No products found" />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
            <table className="w-full min-w-[640px] text-left text-[15px]">
              <thead className="border-b border-line text-sm text-ink2"><tr><th className="p-4">Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th className="pr-4 text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-line">
                {list.data.items.map((p) => (
                  <tr key={p.id}>
                    <td className="p-4 font-medium">{p.name}</td><td className="text-ink2">{p.category.name}</td><td>{fmt(p.priceCents)}</td>
                    <td className={p.stock === 0 ? "font-semibold text-bad" : p.stock <= 5 ? "font-semibold text-warn" : ""}>{p.stock}</td>
                    <td>{p.active ? <Badge tone="ok">Active</Badge> : <Badge>Inactive</Badge>}</td>
                    <td className="pr-4 text-right">
                      <Link href={`/admin/products/${p.id}`} className="mr-2 inline-flex min-h-10 items-center rounded-full px-3 font-semibold text-accent hover:bg-surface2">Edit</Link>
                      <button className="min-h-10 rounded-full px-3 text-ink2 hover:bg-surface2" onClick={() => toggle.mutate(p)} disabled={toggle.isPending}>{p.active ? "Deactivate" : "Activate"}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-center gap-3">
            <Button variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <span className="text-sm text-ink2">Page {page} of {list.data.totalPages} · {list.data.total} products</span>
            <Button variant="secondary" disabled={page >= list.data.totalPages} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        </>
      )}
    </div>
  );
}
