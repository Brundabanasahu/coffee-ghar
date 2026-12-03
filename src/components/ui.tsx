import Link from "next/link";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(" ");

const btn =
  "inline-flex items-center justify-center gap-2 rounded-full px-5 min-h-11 text-[15px] font-semibold transition hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed";
const variants = {
  primary: "bg-accent text-accentink hover:brightness-110 active:brightness-95",
  secondary: "border border-line bg-surface text-ink hover:bg-surface2",
  ghost: "text-ink hover:bg-surface2",
  danger: "bg-bad text-white hover:brightness-110",
};

export function Button({
  variant = "primary",
  className,
  ...p
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants }) {
  return <button className={cx(btn, variants[variant], className)} {...p} />;
}

export function LinkButton({
  href,
  variant = "primary",
  className,
  children,
}: {
  href: string;
  variant?: keyof typeof variants;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={cx(btn, variants[variant], className)}>
      {children}
    </Link>
  );
}

export function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-ink2">{hint}</span>}
      {error && (
        <span role="alert" className="mt-1 block text-bad">
          {error}
        </span>
      )}
    </label>
  );
}

const field =
  "w-full min-h-11 rounded-xl border border-line bg-surface px-3.5 text-base text-ink placeholder:text-ink2/70";
export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={cx(field, p.className)} />;
export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={cx(field, p.className)} />;

export function Badge({ tone = "neutral", children }: { tone?: "neutral" | "ok" | "warn" | "bad" | "accent"; children: ReactNode }) {
  const tones = {
    neutral: "bg-surface2 text-ink2",
    ok: "bg-ok/15 text-ok",
    warn: "bg-warn/15 text-warn",
    bad: "bg-bad/15 text-bad",
    accent: "bg-accentsoft text-accent",
  };
  return <span className={cx("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold", tones[tone])}>{children}</span>;
}

export const Card = ({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cx("rounded-2xl border border-line bg-surface", className)} {...p} />
);

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line px-6 py-14 text-center">
      <h3 className="text-xl">{title}</h3>
      {body && <p className="mx-auto mt-2 max-w-md text-ink2">{body}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function ErrorBox({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-bad/40 bg-bad/10 p-5 text-center">
      <p className="font-medium text-bad">{message}</p>
      {retry && (
        <Button variant="secondary" className="mt-3" onClick={retry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export const statusTone = { PENDING: "warn", CONFIRMED: "accent", SHIPPED: "accent", DELIVERED: "ok", CANCELLED: "bad" } as const;
export { cx };
