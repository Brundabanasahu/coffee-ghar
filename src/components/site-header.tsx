"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, Leaf, Search, ShoppingBag, User, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { cartCount, useCart } from "@/lib/cart-store";

type Me = { user: { id: string; name: string; email: string; role: "CUSTOMER" | "ADMIN" } | null };

const shop = [
  { href: "/products", label: "All products" },
  { href: "/products?category=coffee-beans", label: "Coffee and beans" },
  { href: "/products?category=brewers", label: "Brewers" },
  { href: "/products?category=grinders", label: "Grinders" },
  { href: "/products?category=kettles-scales", label: "Kettles and scales" },
  { href: "/products?category=mugs-accessories", label: "Cups and accessories" },
];
const pages = [
  { href: "/story", label: "Our Story" },
  { href: "/brewing-guide", label: "Brewing Guide" },
  { href: "/journal", label: "Journal" },
];

export function SiteHeader() {
  const router = useRouter();
  const qc = useQueryClient();
  const items = useCart((s) => s.items);
  const [mounted, setMounted] = useState(false);
  const [searching, setSearching] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => setMounted(true), []);
  useEffect(() => { if (searching) searchRef.current?.focus(); }, [searching]);
  const me = useQuery({ queryKey: ["me"], queryFn: () => api<Me>("/api/auth/me") });
  const logout = useMutation({
    mutationFn: () => api("/api/auth/logout", { method: "POST" }),
    onSuccess: () => {
      qc.clear();
      router.push("/");
      router.refresh();
    },
  });
  const user = me.data?.user;
  const count = mounted ? cartCount(items) : 0;
  const prev = useRef(0);
  const [bump, setBump] = useState(false);
  useEffect(() => {
    if (count > prev.current) {
      setBump(true);
      const t = setTimeout(() => setBump(false), 450);
      prev.current = count;
      return () => clearTimeout(t);
    }
    prev.current = count;
  }, [count]);

  const icon = "relative flex min-h-11 min-w-11 items-center justify-center rounded-full hover:bg-surface2";

  return (
    <header className="sticky top-0 z-40 border-b border-line/60 glass-bar">
      <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-3 px-4 py-2.5 sm:px-6 md:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="flex items-center gap-2 font-display text-2xl font-semibold" aria-label="Coffee Ghar home">
          <Leaf className="h-7 w-7 text-accent" aria-hidden /> Coffee Ghar
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          <div className="group relative">
            <Link href="/products" className="flex min-h-11 items-center gap-1 rounded-full px-4 text-[15px] font-medium hover:bg-surface2">
              Shop <ChevronDown className="h-4 w-4" aria-hidden />
            </Link>
            <div className="invisible absolute left-0 top-full w-56 pt-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <ul className="glass rounded-2xl p-1.5 shadow-xl">
                {shop.map((s) => (
                  <li key={s.href}><Link href={s.href} className="block rounded-xl px-3 py-2.5 text-sm hover:bg-surface2">{s.label}</Link></li>
                ))}
              </ul>
            </div>
          </div>
          {pages.map((p) => (
            <Link key={p.href} href={p.href} className="flex min-h-11 items-center rounded-full px-4 text-[15px] font-medium hover:bg-surface2">{p.label}</Link>
          ))}
        </nav>

        <div className="flex items-center justify-end gap-0.5" role="group" aria-label="Search, account and cart">
          <button className={icon} onClick={() => setSearching((s) => !s)} aria-label={searching ? "Close search" : "Search"} aria-expanded={searching}>
            {searching ? <X className="h-5 w-5" aria-hidden /> : <Search className="h-5 w-5" aria-hidden />}
          </button>
          {user ? (
            <div className="group relative">
              <button className="flex min-h-11 items-center gap-2 rounded-full px-3 hover:bg-surface2" aria-haspopup="menu">
                <User className="h-5 w-5" aria-hidden />
                <span className="hidden max-w-28 truncate text-sm font-medium sm:inline">{user.name.split(" ")[0]}</span>
              </button>
              <div className="invisible absolute right-0 top-full w-48 pt-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                <div className="glass rounded-2xl p-1.5 shadow-xl" role="menu">
                  <Link role="menuitem" href="/orders" className="block rounded-xl px-3 py-2.5 text-sm hover:bg-surface2">My orders</Link>
                  {user.role === "ADMIN" && <Link role="menuitem" href="/admin" className="block rounded-xl px-3 py-2.5 text-sm hover:bg-surface2">Admin dashboard</Link>}
                  <button role="menuitem" onClick={() => logout.mutate()} className="block w-full rounded-xl px-3 py-2.5 text-left text-sm hover:bg-surface2">Sign out</button>
                </div>
              </div>
            </div>
          ) : (
            <Link href="/login" className={icon} aria-label="Sign in"><User className="h-5 w-5" aria-hidden /></Link>
          )}
          <Link href="/cart" className={icon} aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}>
            <ShoppingBag className="h-5 w-5" aria-hidden />
            {count > 0 && (
              <span className={`absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-accentink ${bump ? "bump" : ""}`}>{count}</span>
            )}
          </Link>
        </div>
      </div>

      {searching && (
        <form action="/products" role="search" className="border-t border-line/60">
          <label className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
            <span className="sr-only">Search products</span>
            <Search className="h-5 w-5 shrink-0 text-ink2" aria-hidden />
            <input ref={searchRef} name="q" type="search" placeholder="Search beans, grinders, kettles" className="min-h-11 w-full bg-transparent text-base outline-none placeholder:text-ink2/70" />
            <button type="submit" className="rounded-lg bg-[#3a2217] px-4 py-2 text-sm font-semibold text-[#fbf3ea]">Search</button>
          </label>
        </form>
      )}

      {/* Phones: one scrolling row so every page stays reachable */}
      <ul className="flex gap-1 overflow-x-auto border-t border-line/60 px-3 py-1.5 md:hidden">
        {[...shop.slice(0, 4), ...pages].map((n) => (
          <li key={n.href} className="shrink-0"><Link href={n.href} className="block min-h-10 rounded-full px-3.5 py-2 text-sm font-medium text-ink2 hover:bg-surface2 hover:text-ink">{n.label}</Link></li>
        ))}
      </ul>
    </header>
  );
}
