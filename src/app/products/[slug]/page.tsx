import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import { Badge } from "@/components/ui";
import { db } from "@/lib/db";
import { fmt } from "@/lib/money";
import { AddToCart } from "./add-to-cart";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await db.product.findFirst({ where: { slug, active: true }, select: { name: true, description: true } });
  return p ? { title: p.name, description: p.description } : { title: "Not found" };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const p = await db.product.findFirst({ where: { slug, active: true }, include: { category: true } });
  if (!p) notFound();
  const related = await db.product.findMany({
    where: { categoryId: p.categoryId, active: true, id: { not: p.id } },
    take: 4,
    orderBy: { featured: "desc" },
    include: { category: { select: { name: true, slug: true } } },
  });

  const stockBadge =
    p.stock === 0 ? <Badge tone="bad">Sold out</Badge> : p.stock <= 5 ? <Badge tone="warn">Only {p.stock} left</Badge> : <Badge tone="ok">In stock</Badge>;

  return (
    <div className="py-8 sm:py-10">
      <nav aria-label="Breadcrumb" className="text-sm text-ink2">
        <Link href="/products" className="hover:text-ink">Shop</Link> /{" "}
        <Link href={`/products?category=${p.category.slug}`} className="hover:text-ink">{p.category.name}</Link>
      </nav>
      <div className="mt-5 grid gap-8 md:grid-cols-2 lg:gap-14">
        <div className="overflow-hidden rounded-3xl border border-line bg-surface2">
          <ProductImage src={p.imageUrl} alt={p.name} priority sizes="(min-width:768px) 50vw, 100vw" />
        </div>
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-ink2">{p.category.name}</p>
          <h1 className="mt-1 text-4xl leading-tight">{p.name}</h1>
          <p className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-semibold">{fmt(p.priceCents)}</span>
            {p.compareAtCents && <s className="text-lg text-ink2">{fmt(p.compareAtCents)}</s>}
          </p>
          <div className="mt-3">{stockBadge}</div>
          <p className="mt-6 text-lg leading-relaxed text-ink2">{p.description}</p>
          <AddToCart productId={p.id} stock={p.stock} name={p.name} />
          <ul className="mt-8 space-y-2 border-t border-line pt-6 text-ink2">
            <li>Free shipping across India on orders over ₹999</li>
            <li>7-day easy returns</li>
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20" aria-labelledby="rel">
          <h2 id="rel" className="text-3xl">You might also like</h2>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {related.map((r) => (
              <li key={r.id}><ProductCard p={r} /></li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
