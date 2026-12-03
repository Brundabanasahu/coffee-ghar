import type { Metadata } from "next";
import { H, InfoPage } from "@/components/info-page";

export const metadata: Metadata = { title: "Brewing guide" };
export default function Page() {
  return (
    <InfoPage eyebrow="Brewing guide" title="Three ways to a better cup" intro="Fresh beans, a clean brewer and a scale will do more for your coffee than any gadget.">
      <section><H>South Indian filter coffee</H><p>Add 3 tablespoons of filter coffee powder to the top chamber, pour 150 ml of just-boiled water, cover and wait 15 to 20 minutes for the decoction. Mix 1 part decoction with 2 parts hot milk and sugar to taste.</p></section>
      <section><H>Pour-over</H><p>Use 15 g of medium-ground coffee to 250 ml of water at about 93 °C. Wet the filter, bloom the grounds with 30 ml for 30 seconds, then pour in slow circles until you reach 250 ml. Aim to finish around 3 minutes.</p></section>
      <section><H>French press</H><p>Use 30 g coarse coffee to 500 ml of water just off the boil. Stir, cover, wait 4 minutes, press slowly and pour at once so it does not over-extract.</p></section>
    </InfoPage>
  );
}
