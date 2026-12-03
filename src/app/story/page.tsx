import type { Metadata } from "next";
import { H, InfoPage } from "@/components/info-page";

export const metadata: Metadata = { title: "Our story" };
export default function Page() {
  return (
    <InfoPage eyebrow="Our story" title="More than coffee. It's home." intro="Coffee Ghar is a fictional store, built to show what a careful, honest coffee shop could feel like online.">
      <section><H>From the estate to your cup</H><p>We buy single-estate beans from Chikmagalur, Coorg, Araku and the Nilgiris, roast them in small batches and send them out while they are still fresh. Every bag names the estate it came from.</p></section>
      <section><H>Kaapi, ghar jaisi</H><p>South Indian filter coffee is our home ground, so alongside specialty beans you will find filter powder, brass filters and davara sets. Good coffee does not need to be complicated.</p></section>
      <section><H>About this demo</H><p>The brand, products and people here are fictional. Payments are a mock and no real order will ever ship. The project exists to demonstrate a careful engineering approach to checkout, inventory and concurrency.</p></section>
    </InfoPage>
  );
}
