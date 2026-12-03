import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { Providers } from "@/components/providers";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Coffee Ghar: Indian specialty coffee and brewing gear", template: "%s | Coffee Ghar" },
  description: "Single-estate Indian coffee, filter-coffee kits, brewers and grinders, delivered across India. A full-stack e-commerce demo.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, colorScheme: "light dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-accentink">
          Skip to content
        </a>
        <Providers>
          <div className="bg-[#3a2217] px-4 py-2 text-center text-sm text-[#fbf3ea]">
            <span aria-hidden>🌿</span> A little warmth, delivered to your doorstep · Free shipping over ₹999
          </div>
          <SiteHeader />
          <main id="main" className="mx-auto min-h-[60dvh] max-w-7xl px-4 sm:px-6">
            {children}
          </main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
