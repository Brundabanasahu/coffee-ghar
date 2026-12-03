import type { Metadata } from "next";
import { H, InfoPage } from "@/components/info-page";

export const metadata: Metadata = { title: "Journal" };
export default function Page() {
  return (
    <InfoPage eyebrow="Journal" title="Notes from the roastery" intro="Short reads on beans, brewing and the places coffee comes from.">
      <section><H>Why peaberry tastes different</H><p>A peaberry is a single round bean instead of the usual two flat halves. It roasts evenly and tends to taste brighter and sweeter, which is why our Coorg Peaberry is a favourite.</p></section>
      <section><H>How fresh is fresh?</H><p>Coffee is at its best from about a week to a month after roasting. We roast to order so beans leave us within 48 hours.</p></section>
      <section><H>Grind size in one line</H><p>The finer the grind, the faster it extracts: espresso fine, pour-over medium, French press coarse. If the cup tastes sour, grind finer; if bitter, grind coarser.</p></section>
    </InfoPage>
  );
}
