import { Check } from "lucide-react";

const steps = ["Cart", "Address and pay", "Done"];

/** current: 0 = cart, 1 = address and payment, 2 = order placed. */
export function CheckoutSteps({ current }: { current: 0 | 1 | 2 }) {
  return (
    <ol className="flex items-center gap-2 text-sm" aria-label="Checkout progress">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2" aria-current={i === current ? "step" : undefined}>
          <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${i < current ? "bg-ok text-white" : i === current ? "bg-accent text-accentink" : "bg-surface2 text-ink2"}`}>
            {i < current ? <Check className="h-4 w-4" aria-hidden /> : i + 1}
          </span>
          <span className={i === current ? "font-semibold" : "text-ink2"}>{s}</span>
          {i < steps.length - 1 && <span className="mx-1 h-px w-6 bg-line sm:w-10" aria-hidden />}
        </li>
      ))}
    </ol>
  );
}
