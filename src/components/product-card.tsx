import Link from "next/link";
import { per100g, sizeOf } from "@/lib/format";
import { fmt } from "@/lib/money";
import { Badge } from "./ui";
import { ProductImage } from "./product-image";

export type CardProduct = {
  id: string;
  slug: string;
  name: string;
  imageUrl: string;
  priceCents: number;
  compareAtCents: number | null;
  stock: number;
  category?: { name: string; slug: string };
};

export function ProductCard({ p }: { p: CardProduct }) {
  const sold = p.stock === 0;
  return (
    <Link
      href={`/products/${p.slug}`}
      className="group block overflow-hidden rounded-2xl border border-line bg-surface transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="relative overflow-hidden bg-surface2">
        <div className={sold ? "opacity-50 grayscale" : "transition duration-300 group-hover:scale-[1.03]"}>
          <ProductImage src={p.imageUrl} alt={p.name} sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw" />
        </div>
        <div className="absolute left-3 top-3 flex gap-1.5">
          {sold && <Badge tone="bad">Sold out</Badge>}
          {!sold && p.stock <= 5 && <Badge tone="warn">Only {p.stock} left</Badge>}
          {p.compareAtCents && !sold && <Badge tone="accent">Sale</Badge>}
        </div>
      </div>
      <div className="p-4">
        {p.category && <p className="text-xs font-medium uppercase tracking-wide text-ink2">{p.category.name}</p>}
        <h3 className="mt-1 line-clamp-2 min-h-[2.8em] text-[17px] leading-snug">{p.name}</h3>
        <p className="mt-2 flex items-baseline gap-2">
          <span className="text-lg font-semibold">{fmt(p.priceCents)}</span>
          {p.compareAtCents && <s className="text-sm text-ink2">{fmt(p.compareAtCents)}</s>}
        </p>
        {sizeOf(p.name) && (
          <p className="mt-0.5 text-xs text-ink2">
            {sizeOf(p.name)!.label}
            {per100g(p.name, p.priceCents) ? ` · ${fmt(per100g(p.name, p.priceCents)!)} per 100 g` : ""}
          </p>
        )}
      </div>
    </Link>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface" aria-hidden>
      <div className="skeleton aspect-square rounded-none" />
      <div className="space-y-2 p-4">
        <div className="skeleton h-3 w-1/3" />
        <div className="skeleton h-5 w-4/5" />
        <div className="skeleton h-5 w-1/4" />
      </div>
    </div>
  );
}
