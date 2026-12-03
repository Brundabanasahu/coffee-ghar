"use client";
import { useQuery } from "@tanstack/react-query";
import { Minus, TrendingDown, TrendingUp, Banknote, ShoppingBag, Users, Package } from "lucide-react";
import Link from "next/link";
import { Card, ErrorBox } from "@/components/ui";
import { StatusBadge, type OrderData } from "@/components/order-view";
import { api } from "@/lib/api";
import { fmt } from "@/lib/money";

type Stats = {
  revenueCents: number; orders: number; customers: number; products: number;
  lowStock: { id: string; name: string; stock: number }[];
  byStatus: Record<string, number>;
  daily: { date: string; cents: number }[];
  trends: { orders: [number, number]; customers: [number, number] };
  recent: { id: string; number: string; customerName: string; totalCents: number; status: OrderData["status"]; createdAt: string }[];
};

function Trend({ cur, prev }: { cur: number; prev: number }) {
  if (cur === 0 && prev === 0) return <span className="flex items-center gap-1 text-xs opacity-80"><Minus className="h-3.5 w-3.5" aria-hidden /> No change vs last week</span>;
  if (prev === 0) return <span className="flex items-center gap-1 text-xs font-semibold"><TrendingUp className="h-3.5 w-3.5" aria-hidden /> New this week</span>;
  const pct = Math.round(((cur - prev) / prev) * 100);
  const Up = pct >= 0 ? TrendingUp : TrendingDown;
  return <span className="flex items-center gap-1 text-xs font-semibold"><Up className="h-3.5 w-3.5" aria-hidden /> {pct >= 0 ? "+" : ""}{pct}% vs last week</span>;
}

function Sparkline({ data }: { data: { date: string; cents: number }[] }) {
  const max = Math.max(...data.map((d) => d.cents), 1);
  const w = 320, h = 70;
  const pts = data.map((d, i) => [(i / (data.length - 1)) * w, h - 6 - (d.cents / max) * (h - 14)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const total = data.reduce((n, d) => n + d.cents, 0);
  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-20 w-full" role="img" aria-label={`Paid revenue over the last ${data.length} days, total ${fmt(total)}`} preserveAspectRatio="none">
        <path d={`${line} L${w} ${h} L0 ${h} Z`} fill="var(--accent)" opacity="0.15" />
        <path d={line} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="3.5" fill="var(--accent)" />
      </svg>
      <p className="mt-1 text-sm text-ink2">Last {data.length} days: <span className="font-semibold text-ink">{fmt(total)}</span></p>
    </div>
  );
}

export default function AdminOverview() {
  const q = useQuery({ queryKey: ["admin-stats"], queryFn: () => api<Stats>("/api/admin/stats") });
  if (q.isError) return <ErrorBox message="Couldn't load metrics." retry={() => q.refetch()} />;
  const s = q.data;
  const half = (d: Stats["daily"]) => [d.slice(7).reduce((n, x) => n + x.cents, 0), d.slice(0, 7).reduce((n, x) => n + x.cents, 0)] as const;
  const cards = s && [
    { l: "Revenue (paid)", v: fmt(s.revenueCents), cls: "tile-rev", Icon: Banknote, t: <Trend cur={half(s.daily)[0]} prev={half(s.daily)[1]} /> },
    { l: "Orders", v: s.orders, cls: "tile-ord", Icon: ShoppingBag, t: <Trend cur={s.trends.orders[0]} prev={s.trends.orders[1]} /> },
    { l: "Customers", v: s.customers, cls: "tile-cus", Icon: Users, t: <Trend cur={s.trends.customers[0]} prev={s.trends.customers[1]} /> },
    { l: "Active products", v: s.products, cls: "tile-prd", Icon: Package, t: <span className="text-xs opacity-80">In the catalogue</span> },
  ];
  return (
    <div className="space-y-6">
      <h1 className="text-4xl">Overview</h1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {(cards ?? [0, 1, 2, 3]).map((c, i) =>
          typeof c === "number" ? <div key={i} className="skeleton h-28" /> : (
            <div key={c.l} className={`tile ${c.cls} p-5 transition hover:-translate-y-0.5`}>
              <div className="flex items-center justify-between"><p className="text-sm opacity-90">{c.l}</p><c.Icon className="h-5 w-5 opacity-80" aria-hidden /></div>
              <p className="mt-1 font-display text-3xl font-semibold">{c.v}</p>
              <div className="mt-1">{c.t}</div>
            </div>
          ),
        )}
      </div>
      <Card className="glass p-5">
        <h2 className="text-xl">Revenue trend</h2>
        <div className="mt-3">{s ? <Sparkline data={s.daily} /> : <div className="skeleton h-24" />}</div>
      </Card>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="glass p-5">
          <h2 className="text-xl">Orders by status</h2>
          <ul className="mt-3 space-y-2">
            {(["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"] as const).map((st) => (
              <li key={st} className="flex items-center justify-between"><StatusBadge s={st} /><span className="font-semibold">{s?.byStatus[st] ?? 0}</span></li>
            ))}
          </ul>
        </Card>
        <Card className="glass p-5">
          <h2 className="text-xl">Low stock</h2>
          {s && s.lowStock.length === 0 && <p className="mt-3 text-ink2">Everything is well stocked.</p>}
          <ul className="mt-3 space-y-2">
            {s?.lowStock.map((p) => (
              <li key={p.id} className="flex justify-between gap-3 text-[15px]"><span className="truncate">{p.name}</span><span className={p.stock === 0 ? "font-semibold text-bad" : "font-semibold text-warn"}>{p.stock} left</span></li>
            ))}
          </ul>
          <Link href="/admin/inventory" className="mt-4 inline-block text-sm font-semibold text-accent">Manage inventory</Link>
        </Card>
      </div>
      <Card className="glass p-5">
        <div className="flex justify-between"><h2 className="text-xl">Recent orders</h2><Link href="/admin/orders" className="text-sm font-semibold text-accent">View all</Link></div>
        <ul className="stagger mt-3 divide-y divide-line">
          {s?.recent.length === 0 && <li className="py-3 text-ink2">No orders yet.</li>}
          {s?.recent.map((o) => (
            <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-[15px]">
              <span><span className="font-semibold">{o.number}</span> <span className="text-ink2">· {o.customerName}</span></span>
              <span className="flex items-center gap-3"><StatusBadge s={o.status} /><span className="font-semibold">{fmt(o.totalCents)}</span></span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
