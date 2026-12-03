"use client";
import { Leaf } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useToast } from "./toast";

export function SiteFooter() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  return (
    <footer className="mt-20 border-t border-white/10 bg-[#0b0705] text-[#f3ede4]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.2fr_1fr_1fr_1.4fr]">
        <div>
          <p className="flex items-center gap-2 font-display text-2xl font-semibold"><Leaf className="h-6 w-6 text-accent" aria-hidden /> Coffee Ghar</p>
          <p className="mt-2 max-w-xs text-[#b9ad9f]">More than coffee. It&apos;s home. Single-estate Indian coffee and the gear to brew it well. Prices in INR, inclusive of GST.</p>
        </div>
        <div>
          <p className="font-semibold">Shop</p>
          <ul className="mt-3 space-y-2 text-[#b9ad9f]">
            <li><Link href="/products" className="hover:text-white">All products</Link></li>
            <li><Link href="/products?category=coffee-beans" className="hover:text-white">Coffee beans</Link></li>
            <li><Link href="/products?category=brewers" className="hover:text-white">Brewers</Link></li>
            <li><Link href="/products?category=grinders" className="hover:text-white">Grinders</Link></li>
            <li><Link href="/products?category=mugs-accessories" className="hover:text-white">Accessories</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold">Learn</p>
          <ul className="mt-3 space-y-2 text-[#b9ad9f]">
            <li><Link href="/story" className="hover:text-white">Our story</Link></li>
            <li><Link href="/brewing-guide" className="hover:text-white">Brewing guide</Link></li>
            <li><Link href="/journal" className="hover:text-white">Journal</Link></li>
            <li><Link href="/api-docs" className="hover:text-white">API documentation</Link></li>
            <li><a href="https://coffee-ghar-story.vercel.app" className="hover:text-white" target="_blank" rel="noreferrer">Project story and docs</a></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold">Join our coffee family</p>
          <p className="mt-2 text-sm text-[#b9ad9f]">Brewing tips and new roasts. Demo store: your email is not stored.</p>
          <form
            className="mt-3 flex overflow-hidden rounded-lg border border-white/15 focus-within:border-accent"
            onSubmit={(e) => { e.preventDefault(); toast({ message: "Thanks! (demo: nothing was saved)" }); setEmail(""); }}
          >
            <label className="flex-1"><span className="sr-only">Email address</span>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" className="min-h-11 w-full bg-transparent px-3 text-base outline-none placeholder:text-[#8c8073]" />
            </label>
            <button className="bg-[#fbf3ea] px-4 text-sm font-semibold text-[#2a1810] hover:bg-white">Subscribe</button>
          </form>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-sm text-[#b9ad9f] sm:flex-row sm:px-6">
          <p>© 2026 Coffee Ghar. A fictional store. Payments are a mock.</p>
          <p className="flex items-center gap-2 font-display text-base italic text-[#f3ede4]"><Leaf className="h-4 w-4 text-accent" aria-hidden /> Brew. Sip. Belong.</p>
          <p>Photos from <a href="https://unsplash.com" className="underline hover:text-white" target="_blank" rel="noreferrer">Unsplash</a> contributors</p>
        </div>
      </div>
    </footer>
  );
}
