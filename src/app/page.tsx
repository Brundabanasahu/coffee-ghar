import { ArrowRight, Leaf, Truck, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { LinkButton } from "@/components/ui";
import { db } from "@/lib/db";
import { HERO_PHOTO } from "../../prisma/photos";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [featured, categories] = await Promise.all([
    db.product.findMany({
      where: { active: true, featured: true },
      take: 8,
      orderBy: { createdAt: "desc" },
      include: { category: { select: { name: true, slug: true } } },
    }),
    db.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-16 pb-4 pt-6 sm:space-y-20 sm:pt-10">
      <section className="grid items-center gap-8 hero-bg overflow-hidden rounded-3xl px-6 py-10 sm:px-12 sm:py-14 md:grid-cols-2">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">Namaste · Grown in India · Roasted to order</p>
          <h1 className="mt-3 text-4xl font-semibold leading-[1.05] sm:text-6xl">Coffee worth slowing down for.</h1>
          <p className="mt-2 font-display text-2xl italic text-accent">Kaapi, ghar jaisi.</p>
          <p className="mt-4 max-w-md text-lg text-ink2">
            Single-estate coffee from Chikmagalur, Coorg and Araku, plus everything for a proper South Indian filter kaapi. Roasted to order, delivered across India.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <LinkButton href="/products">Shop the collection</LinkButton>
            <LinkButton href="/products?q=filter" variant="secondary">
              Filter coffee
            </LinkButton>
          </div>
        </div>
        <div className="mx-auto w-full max-w-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={HERO_PHOTO} alt="Coffee being poured into a mug" className="aspect-square w-full rounded-3xl object-cover shadow-2xl" />
        </div>
      </section>

      <section aria-labelledby="promo" className="flex flex-col items-start justify-between gap-4 promo-bg reveal rounded-2xl p-6 sm:flex-row sm:items-center sm:px-10">
        <div>
          <h2 id="promo" className="text-2xl">
            Welcome offer: 10% off your first order, or ₹100 off over ₹1,000
          </h2>
          <p className="mt-1 opacity-80">
            Use <code className="rounded bg-bg/15 px-2 py-0.5 font-mono font-semibold">WELCOME10</code> or <code className="rounded bg-bg/15 px-2 py-0.5 font-mono font-semibold">GHAR100</code> at checkout. Free shipping over ₹999.
          </p>
        </div>
        <Link href="/products" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-bg px-5 font-semibold text-ink">
          Start shopping <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </section>

      <section aria-labelledby="cats" className="reveal">
        <h2 id="cats" className="text-3xl">
          Shop by category
        </h2>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          {categories.map((c) => (
            <li key={c.id}>
              <Link href={`/products?category=${c.slug}`} className="block h-full rounded-2xl border border-line bg-surface p-5 transition hover:-translate-y-0.5 hover:border-accent hover:shadow-md">
                <h3 className="text-lg">{c.name}</h3>
                <p className="mt-1 text-sm text-ink2">{c.blurb}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="feat">
        <div className="flex items-end justify-between gap-4">
          <h2 id="feat" className="text-3xl">
            Featured favourites
          </h2>
          <Link href="/products" className="hidden text-sm font-semibold text-accent sm:block">
            View all
          </Link>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {featured.map((p) => (
            <li key={p.id}>
              <ProductCard p={p} />
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { Icon: Leaf, t: "Roasted to order", d: "Beans leave our roastery within 48 hours." },
          { Icon: Truck, t: "Free shipping over ₹999", d: "Flat ₹49 below that, tracked across India." },
          { Icon: ShieldCheck, t: "Easy returns", d: "Not for you? 7-day replacement or refund." },
        ].map(({ Icon, t, d }) => (
          <div key={t} className="flex gap-4 rounded-2xl border border-line bg-surface p-5">
            <Icon className="mt-0.5 h-6 w-6 shrink-0 text-accent" aria-hidden />
            <div>
              <h3 className="text-lg">{t}</h3>
              <p className="mt-1 text-ink2">{d}</p>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
