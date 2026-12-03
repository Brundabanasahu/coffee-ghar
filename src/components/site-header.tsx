"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Coffee, Search, ShoppingBag, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { cartCount, useCart } from "@/lib/cart-store";

type Me = { user: { id: string; name: string; email: string; role: "CUSTOMER" | "ADMIN" } | null };

const nav = [
  { href: "/products", label: "Shop all" },
  { href: "/products?category=coffee-beans", label: "Beans" },
  { href: "/products?category=brewers", label: "Brewers" },
  { href: "/products?category=grinders", label: "Grinders" },
  { href: "/products?category=kettles-scales", label: "Kettles" },
  { href: "/products?category=mugs-accessories", label: "Mugs" },
];

export function SiteHeader() {
  const router = useRouter();
  const qc = useQueryClient();
  const items = useCart((s) => s.items);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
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

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-display text-2xl font-semibold" aria-label="Coffee Ghar home">
          <Coffee className="h-6 w-6 text-accent" aria-hidden /> Coffee Ghar
        </Link>

        <form action="/products" role="search" className="ml-auto hidden max-w-sm flex-1 md:block">
          <label className="relative block">
            <span className="sr-only">Search products</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink2" aria-hidden />
            <input
              name="q"
              type="search"
              placeholder="Search beans, grinders, kettles"
              className="min-h-11 w-full rounded-full border border-line bg-surface pl-10 pr-4 text-base"
            />
          </label>
        </form>

        <nav className="ml-auto flex items-center gap-1 md:ml-0" aria-label="Account and cart">
          {user ? (
            <div className="group relative">
              <button className="flex min-h-11 items-center gap-2 rounded-full px-3 hover:bg-surface2" aria-haspopup="menu">
                <User className="h-5 w-5" aria-hidden />
                <span className="hidden max-w-28 truncate text-sm font-medium sm:inline">{user.name.split(" ")[0]}</span>
              </button>
              <div className="invisible absolute right-0 top-full w-48 pt-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                <div className="rounded-2xl border border-line bg-surface p-1.5 shadow-xl" role="menu">
                  <Link role="menuitem" href="/orders" className="block rounded-xl px-3 py-2.5 text-sm hover:bg-surface2">
                    My orders
                  </Link>
                  {user.role === "ADMIN" && (
                    <Link role="menuitem" href="/admin" className="block rounded-xl px-3 py-2.5 text-sm hover:bg-surface2">
                      Admin dashboard
                    </Link>
                  )}
                  <button
                    role="menuitem"
                    onClick={() => logout.mutate()}
                    className="block w-full rounded-xl px-3 py-2.5 text-left text-sm hover:bg-surface2"
                  >
                    Sign out
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <Link href="/login" className="flex min-h-11 items-center rounded-full px-4 text-sm font-semibold hover:bg-surface2">
              Sign in
            </Link>
          )}
          <Link
            href="/cart"
            className="relative flex min-h-11 min-w-11 items-center justify-center rounded-full hover:bg-surface2"
            aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
          >
            <ShoppingBag className="h-5 w-5" aria-hidden />
            {count > 0 && (
              <span className={`absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-accentink ${bump ? "bump" : ""}`}>
                {count}
              </span>
            )}
          </Link>
        </nav>
      </div>
      <div className="border-t border-line/60">
        <ul className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-1.5 sm:px-6">
          {nav.map((n) => (
            <li key={n.href} className="shrink-0">
              <Link href={n.href} className="block min-h-10 rounded-full px-3.5 py-2 text-sm font-medium text-ink2 hover:bg-surface2 hover:text-ink">
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
