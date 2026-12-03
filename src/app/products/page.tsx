import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductBrowser } from "./browser";

export const metadata: Metadata = { title: "Shop all" };

export default function ProductsPage() {
  return (
    <div className="py-8 sm:py-10">
      <h1 className="text-4xl">Shop</h1>
      <Suspense fallback={null}>
        <ProductBrowser />
      </Suspense>
    </div>
  );
}
