"use client";
import { useQuery } from "@tanstack/react-query";
import { SlidersHorizontal } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ProductCard, ProductCardSkeleton, type CardProduct } from "@/components/product-card";
import { Button, EmptyState, ErrorBox, Input, Select, cx } from "@/components/ui";
import { api } from "@/lib/api";

type Page = { items: CardProduct[]; total: number; page: number; totalPages: number };
type Cats = { categories: { slug: string; name: string; _count: { products: number } }[] };

export function ProductBrowser() {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const q = sp.get("q") ?? "";
  const category = sp.get("category") ?? "";
  const sort = sp.get("sort") ?? "featured";
  const inStock = sp.get("inStock") === "true";
  const page = Number(sp.get("page") ?? 1) || 1;

  const [search, setSearch] = useState(q);
  useEffect(() => setSearch(q), [q]);

  const set = (patch: Record<string, string | null>) => {
    const n = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) (v ? n.set(k, v) : n.delete(k));
    if (!("page" in patch)) n.delete("page");
    router.replace(`${pathname}?${n.toString()}`, { scroll: false });
  };

  const cats = useQuery({ queryKey: ["categories"], queryFn: () => api<Cats>("/api/categories") });
  const list = useQuery({
    queryKey: ["products", q, category, sort, inStock, page],
    queryFn: () => {
      const n = new URLSearchParams({ sort, page: String(page), pageSize: "12" });
      if (q) n.set("q", q);
      if (category) n.set("category", category);
      if (inStock) n.set("inStock", "true");
      return api<Page>(`/api/products?${n}`);
    },
    placeholderData: (prev) => prev,
  });

  const filters = (
    <div className="space-y-6">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          set({ q: search.trim() || null });
        }}
      >
        <label className="block text-sm font-medium">
          Search
          <Input className="mt-1.5" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="e.g. ethiopia, grinder" />
        </label>
      </form>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Category</legend>
        <div className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
          {[{ slug: "", name: "All products", _count: { products: 0 } }, ...(cats.data?.categories ?? [])].map((c) => (
            <button
              key={c.slug || "all"}
              onClick={() => set({ category: c.slug || null })}
              aria-pressed={category === c.slug}
              className={cx(
                "min-h-10 rounded-full border px-4 py-2 text-left text-sm transition lg:rounded-xl",
                category === c.slug ? "border-accent bg-accentsoft font-semibold text-accent" : "border-line bg-surface hover:bg-surface2",
              )}
            >
              {c.name}
              {c.slug && <span className="ml-1.5 text-ink2">({c._count.products})</span>}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="flex min-h-10 items-center gap-3 text-sm font-medium">
        <input type="checkbox" className="h-5 w-5 accent-[var(--accent)]" checked={inStock} onChange={(e) => set({ inStock: e.target.checked ? "true" : null })} />
        In stock only
      </label>
      {(q || category || inStock) && (
        <Button variant="ghost" onClick={() => router.replace(pathname)} className="w-full">
          Clear all filters
        </Button>
      )}
    </div>
  );

  const d = list.data;
  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-[250px_1fr]">
      <aside className="hidden lg:block">{filters}</aside>
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-ink2" aria-live="polite">
            {d ? `${d.total} product${d.total === 1 ? "" : "s"}` : "Loading…"}
            {q && <> for “{q}”</>}
          </p>
          <div className="flex items-center gap-2">
            <Button variant="secondary" className="lg:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
              <SlidersHorizontal className="h-4 w-4" aria-hidden /> Filters
            </Button>
            <label className="flex items-center gap-2 text-sm">
              <span className="sr-only sm:not-sr-only">Sort</span>
              <Select value={sort} onChange={(e) => set({ sort: e.target.value === "featured" ? null : e.target.value })} className="w-auto">
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="name">Name A-Z</option>
              </Select>
            </label>
          </div>
        </div>
        {open && <div className="mt-4 rounded-2xl border border-line bg-surface p-4 lg:hidden">{filters}</div>}

        <div className="mt-5">
          {list.isError ? (
            <ErrorBox message="We couldn't load products." retry={() => list.refetch()} />
          ) : !d ? (
            <ul className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => (
                <li key={i}>
                  <ProductCardSkeleton />
                </li>
              ))}
            </ul>
          ) : d.items.length === 0 ? (
            <EmptyState
              title="No products match"
              body="Try a different search term or remove a filter."
              action={<Button onClick={() => router.replace(pathname)}>Clear filters</Button>}
            />
          ) : (
            <>
              <ul className={cx("grid grid-cols-2 gap-3 transition-opacity sm:gap-5 xl:grid-cols-3", list.isPlaceholderData && "opacity-60")}>
                {d.items.map((p) => (
                  <li key={p.id}>
                    <ProductCard p={p} />
                  </li>
                ))}
              </ul>
              {d.totalPages > 1 && (
                <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Pagination">
                  <Button variant="secondary" disabled={page <= 1} onClick={() => set({ page: String(page - 1) })}>
                    Previous
                  </Button>
                  <span className="text-sm text-ink2">
                    Page {d.page} of {d.totalPages}
                  </span>
                  <Button variant="secondary" disabled={page >= d.totalPages} onClick={() => set({ page: String(page + 1) })}>
                    Next
                  </Button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
