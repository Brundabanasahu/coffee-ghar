import { Check } from "lucide-react";
import { fmt } from "@/lib/money";

export type OrderData = {
  id: string;
  number: string;
  status: "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  paymentStatus: "UNPAID" | "PAID";
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  totalCents: number;
  couponCode: string | null;
  customerName: string;
  customerEmail: string;
  shippingAddress: { line1: string; line2?: string; city: string; state: string; postalCode: string; country: string };
  createdAt: string;
  items: { id: string; name: string; unitPriceCents: number; quantity: number }[];
};

const pill: Record<OrderData["status"], string> = {
  PENDING: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
  CONFIRMED: "bg-indigo-500/15 text-indigo-800 dark:text-indigo-300",
  SHIPPED: "bg-sky-500/15 text-sky-800 dark:text-sky-300",
  DELIVERED: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300",
  CANCELLED: "bg-rose-500/15 text-rose-800 dark:text-rose-300",
};
export const StatusBadge = ({ s }: { s: OrderData["status"] }) => (
  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${pill[s]}`}>
    <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
    {s.charAt(0) + s.slice(1).toLowerCase()}
  </span>
);

const steps = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED"] as const;

export function Timeline({ status }: { status: OrderData["status"] }) {
  if (status === "CANCELLED") return <p className="rounded-xl bg-bad/10 p-3 text-sm font-medium text-bad">This order was cancelled and the items were returned to stock.</p>;
  const idx = steps.indexOf(status);
  return (
    <ol className="flex items-center" aria-label="Order progress">
      {steps.map((s, i) => (
        <li key={s} className="flex flex-1 items-center last:flex-none">
          <div className="flex flex-col items-center gap-1.5">
            <span className={`grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${i <= idx ? "bg-accent text-accentink" : "bg-surface2 text-ink2"}`}>
              {i < idx ? <Check className="h-4 w-4" aria-hidden /> : i + 1}
            </span>
            <span className={`text-xs ${i <= idx ? "font-semibold" : "text-ink2"}`}>{s.charAt(0) + s.slice(1).toLowerCase()}</span>
          </div>
          {i < steps.length - 1 && <span className={`mx-2 mb-5 h-0.5 flex-1 ${i < idx ? "bg-accent" : "bg-line"}`} />}
        </li>
      ))}
    </ol>
  );
}

export function OrderLines({ o }: { o: OrderData }) {
  return (
    <ul className="divide-y divide-line text-[15px]">
      {o.items.map((i) => (
        <li key={i.id} className="flex justify-between gap-4 py-3">
          <span>{i.name} <span className="text-ink2">× {i.quantity}</span></span>
          <span>{fmt(i.unitPriceCents * i.quantity)}</span>
        </li>
      ))}
    </ul>
  );
}
