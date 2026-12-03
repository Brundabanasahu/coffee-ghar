"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { Button, EmptyState, ErrorBox, Input } from "@/components/ui";
import { api } from "@/lib/api";
import { fmt } from "@/lib/money";

type C = { id: string; name: string; email: string; createdAt: string; orderCount: number; spentCents: number };

export default function Customers() {
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [page, setPage] = useState(1);
  const list = useQuery({
    queryKey: ["admin-customers", term, page],
    queryFn: () => api<{ customers: C[]; totalPages: number; total: number }>(`/api/admin/customers?page=${page}${term ? `&q=${encodeURIComponent(term)}` : ""}`),
    placeholderData: (p) => p,
  });
  return (
    <div className="space-y-5">
      <h1 className="text-4xl">Customers</h1>
      <form className="flex max-w-md gap-2" onSubmit={(e) => { e.preventDefault(); setPage(1); setTerm(q.trim()); }}>
        <label className="flex-1"><span className="sr-only">Search customers</span><Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or email" /></label>
        <Button variant="secondary" type="submit">Search</Button>
      </form>
      {list.isError ? <ErrorBox message="Couldn't load customers." retry={() => list.refetch()} /> : !list.data ? <div className="skeleton h-72" /> : list.data.customers.length === 0 ? <EmptyState title="No customers yet" /> : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
            <table className="w-full min-w-[560px] text-left text-[15px]">
              <thead className="border-b border-line text-sm text-ink2"><tr><th className="p-4">Customer</th><th>Joined</th><th>Orders</th><th>Spent</th></tr></thead>
              <tbody className="divide-y divide-line">
                {list.data.customers.map((c) => (
                  <tr key={c.id}>
                    <td className="p-4"><Link href={`/admin/customers/${c.id}`} className="font-semibold text-accent hover:underline">{c.name}</Link><div className="text-sm text-ink2">{c.email}</div></td>
                    <td className="text-ink2">{new Date(c.createdAt).toLocaleDateString()}</td><td>{c.orderCount}</td><td>{fmt(c.spentCents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
