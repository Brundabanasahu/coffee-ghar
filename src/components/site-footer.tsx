import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-white/10 bg-[#0b0705] text-[#f3ede4]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-3 sm:px-6">
        <div>
          <p className="font-display text-2xl font-semibold">Coffee Ghar</p>
          <p className="mt-2 max-w-xs text-[#b9ad9f]">Indian specialty coffee and the gear to brew it well, from Coorg to Kaapi. A fictional store built as a full-stack engineering demo. Prices in INR, inclusive of GST.</p>
        </div>
        <div>
          <p className="font-semibold">Shop</p>
          <ul className="mt-3 space-y-2 text-[#b9ad9f]">
            <li><Link href="/products?category=coffee-beans" className="hover:text-white">Coffee beans</Link></li>
            <li><Link href="/products?category=brewers" className="hover:text-white">Brewers</Link></li>
            <li><Link href="/products?category=grinders" className="hover:text-white">Grinders</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold">Demo notes</p>
          <ul className="mt-3 space-y-2 text-[#b9ad9f]">
            <li>Payments are a <strong className="text-white">mock</strong>. No card is ever taken.</li>
            <li><Link href="/api-docs" className="hover:text-white">API documentation</Link></li>
            <li><a href="https://coffee-ghar-story.vercel.app" className="hover:text-white" target="_blank" rel="noreferrer">Project story and docs</a></li>
            <li>Photos from <a href="https://unsplash.com" className="underline hover:text-white" target="_blank" rel="noreferrer">Unsplash</a> contributors</li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
