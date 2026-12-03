import { ArrowRight, Leaf } from "lucide-react";
import Link from "next/link";
import { ProductImage } from "@/components/product-image";
import { QuickAdd } from "@/components/quick-add";
import { db } from "@/lib/db";
import { fmt } from "@/lib/money";
import { HOME_PHOTOS } from "@/lib/home-photos";

export const dynamic = "force-dynamic";

const tiles = [
  { title: "Whole Bean Coffee", href: "/products?category=coffee-beans", img: HOME_PHOTOS.whole },
  { title: "Ground Coffee", href: "/products?q=powder", img: HOME_PHOTOS.ground },
  { title: "Coffee Blends", href: "/products?q=blend", img: HOME_PHOTOS.blend },
];

function Heading({ id, children, right }: { id: string; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4">
      <span className="hidden h-px flex-1 bg-line sm:block" aria-hidden />
      <h2 id={id} className="text-center text-3xl sm:text-4xl">{children}</h2>
      <span className="hidden h-px flex-1 bg-line sm:block" aria-hidden />
      {right}
    </div>
  );
}

export default async function Home() {
  const featured = await db.product.findMany({
    where: { active: true, featured: true },
    take: 4,
    orderBy: { createdAt: "desc" },
    select: { id: true, slug: true, name: true, imageUrl: true, priceCents: true, stock: true },
  });

  return (
    <div className="pb-4">
      {/* Hero: full-bleed photo, text on a soft fade */}
      <section className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden" aria-labelledby="hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={HOME_PHOTOS.hero} alt="" className="absolute inset-0 h-full w-full object-cover object-[70%_center]" />
        <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/90 to-bg/10 md:via-bg/70" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:py-28">
          <div className="max-w-xl">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink2 sm:text-sm">Single origin · Small batch · Freshly roasted</p>
            <h1 id="hero" className="mt-4 text-5xl font-medium leading-[1.02] sm:text-7xl">Your daily ritual, brewed better.</h1>
            <p className="mt-5 max-w-md text-lg text-ink">Thoughtfully sourced beans from Chikmagalur, Coorg and Araku. Carefully roasted. Made for the moments that feel like home.</p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link href="/products" className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#3a2217] px-6 font-semibold text-[#fbf3ea] shadow-lg transition hover:bg-[#2a1810]">
                Shop Coffee <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/story" className="inline-flex items-center gap-1.5 font-medium underline-offset-4 hover:underline">
                Explore our story <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <p className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink2">
              <Leaf className="h-4 w-4 text-accent" aria-hidden /> Freshly roasted · Delivered across India · Use <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono font-semibold text-ink">WELCOME10</code> for 10% off
            </p>
          </div>
        </div>
      </section>

      {/* Find your perfect cup */}
      <section className="mt-16" aria-labelledby="cups">
        <Heading id="cups">Find your perfect cup</Heading>
        <p className="mt-1 text-center text-ink2">A roast for every kind of morning.</p>
        <ul className="reveal mt-8 grid gap-4 sm:grid-cols-3">
          {tiles.map((t) => (
            <li key={t.title}>
              <Link href={t.href} className="group relative block aspect-[4/3] overflow-hidden rounded-xl bg-[#2a1a12]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={t.img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" aria-hidden />
                <div className="absolute inset-x-0 bottom-0 p-5 text-[#fbf3ea]">
                  <h3 className="font-display text-2xl">{t.title}</h3>
                  <span className="mt-1 inline-flex items-center gap-1 text-sm underline-offset-4 group-hover:underline">Explore <ArrowRight className="h-3.5 w-3.5" aria-hidden /></span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Favourites */}
      <section className="mt-16" aria-labelledby="fav">
        <Heading id="fav" right={<Link href="/products" className="shrink-0 text-sm font-medium hover:underline">View all →</Link>}>
          The Coffee Ghar favourites
        </Heading>
        <ul className="reveal mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {featured.map((p) => (
            <li key={p.id} className="overflow-hidden rounded-xl border border-line bg-surface p-3 text-center transition hover:-translate-y-0.5 hover:shadow-lg">
              <Link href={`/products/${p.slug}`} className="block">
                <div className="overflow-hidden rounded-lg bg-surface2"><ProductImage src={p.imageUrl} alt={p.name} sizes="(min-width:1024px) 22vw, 45vw" /></div>
                <h3 className="mt-3 line-clamp-2 min-h-[2.6em] text-[17px] leading-snug">{p.name}</h3>
                <p className="mt-1 text-lg font-semibold">{fmt(p.priceCents)}</p>
              </Link>
              <QuickAdd id={p.id} stock={p.stock} name={p.name} />
            </li>
          ))}
        </ul>
      </section>

      {/* Story banner */}
      <section className="reveal relative left-1/2 mt-16 w-screen -translate-x-1/2 overflow-hidden bg-[#2a1810]" aria-labelledby="mornings">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={HOME_PHOTOS.banner} alt="" loading="lazy" className="absolute inset-y-0 right-0 h-full w-full object-cover object-center opacity-60 md:w-3/5 md:opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#2a1810] via-[#2a1810]/85 to-transparent" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-14 text-[#fbf3ea] sm:px-6 sm:py-20">
          <h2 id="mornings" className="max-w-md text-4xl leading-tight sm:text-5xl">Good coffee. Good mornings. Better moments.</h2>
          <p className="mt-4 max-w-sm text-[#e8dccd]">Carefully sourced beans. Small-batch roasting. A deeper connection in every cup.</p>
          <Link href="/story" className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#fbf3ea] px-6 font-semibold text-[#2a1810] transition hover:bg-white">
            Our story <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>
    </div>
  );
}
