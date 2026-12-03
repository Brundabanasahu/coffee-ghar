import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export function InfoPage({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl py-12 sm:py-16">
      <p className="text-sm font-medium uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
      <h1 className="mt-3 text-5xl leading-tight">{title}</h1>
      <p className="mt-4 text-xl text-ink2">{intro}</p>
      <div className="mt-10 space-y-8 text-[17px] leading-relaxed">{children}</div>
      <Link href="/products" className="mt-12 inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#3a2217] px-6 font-semibold text-[#fbf3ea] hover:bg-[#2a1810]">
        Shop coffee <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </article>
  );
}

export const H = ({ children }: { children: ReactNode }) => <h2 className="mb-2 text-3xl">{children}</h2>;
