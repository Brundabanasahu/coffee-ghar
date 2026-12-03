import { Check } from "lucide-react";
import { fmt } from "@/lib/money";
import { Badge, statusTone } from "./ui";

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

export const StatusBadge = ({ s }: { s: OrderData["status"] }) => <Badge tone={statusTone[s]}>{s.charAt(0) + s.slice(1).toLowerCase()}</Badge>;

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
