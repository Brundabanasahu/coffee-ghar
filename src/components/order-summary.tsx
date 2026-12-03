import { fmt } from "@/lib/money";

export type Totals = {
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  totalCents: number;
  coupon?: { code: string } | null;
};

export function OrderSummary({ t, note }: { t: Totals; note?: React.ReactNode }) {
  return (
    <dl className="space-y-2.5 text-[15px]">
      <div className="flex justify-between"><dt className="text-ink2">Subtotal</dt><dd>{fmt(t.subtotalCents)}</dd></div>
      {t.discountCents > 0 && (
        <div className="flex justify-between text-ok"><dt>Discount{t.coupon ? ` (${t.coupon.code})` : ""}</dt><dd>-{fmt(t.discountCents)}</dd></div>
      )}
      <div className="flex justify-between"><dt className="text-ink2">Shipping</dt><dd>{t.shippingCents === 0 ? "Free" : fmt(t.shippingCents)}</dd></div>
      <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold"><dt>Total</dt><dd>{fmt(t.totalCents)}</dd></div>
      {note}
    </dl>
  );
}
