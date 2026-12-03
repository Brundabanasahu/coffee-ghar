"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Coffee, Eye, EyeOff, Leaf, Lock, Mail, ShieldCheck, Truck, User, UserCog } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { api, ClientApiError } from "@/lib/api";
import { Button } from "./ui";

const inputCls =
  "w-full min-h-12 rounded-xl border border-line bg-surface pl-11 pr-4 text-base text-ink placeholder:text-ink2/70 transition focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15";

function IconField({
  label, icon: Icon, error, hint, right, ...p
}: { label: string; icon: typeof Mail; error?: string; hint?: string; right?: React.ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium">{label}</span>
      <span className="relative block">
        <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink2" aria-hidden />
        <input {...p} aria-invalid={!!error} className={`${inputCls} ${right ? "pr-12" : ""} ${error ? "border-bad" : ""}`} />
        {right}
      </span>
      {hint && !error && <span className="mt-1 block text-ink2">{hint}</span>}
      {error && <span role="alert" className="mt-1 block text-bad">{error}</span>}
    </label>
  );
}

const demos = [
  { label: "Demo customer", sub: "Shop and check out", email: "customer@coffeeghar.test", password: "Demo#12345", Icon: User },
  { label: "Demo admin", sub: "Open the dashboard", email: "admin@coffeeghar.test", password: "Admin#12345", Icon: UserCog },
];

export function AuthForm({ mode, photo }: { mode: "login" | "register"; photo?: string }) {
  const router = useRouter();
  const qc = useQueryClient();
  const raw = useSearchParams().get("next") ?? "/";
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/"; // never redirect off-site
  const [v, setV] = useState({ name: "", email: "", password: "" });
  const [show, setShow] = useState(false);
  const m = useMutation({
    mutationFn: (creds?: { email: string; password: string }) =>
      api<{ user: { role: string } }>(`/api/auth/${mode}`, {
        method: "POST",
        json: creds ?? (mode === "login" ? { email: v.email, password: v.password } : v),
      }),
    onSuccess: async (r) => {
      await qc.invalidateQueries({ queryKey: ["me"] });
      router.push(next === "/" && r.user.role === "ADMIN" ? "/admin" : next);
      router.refresh();
    },
  });
  const err = m.error instanceof ClientApiError ? m.error : null;
  const fe = (p: string) => err?.details?.find((d) => d.path === p)?.message;
  const login = mode === "login";
  const q = next !== "/" ? `?next=${encodeURIComponent(next)}` : "";

  return (
    <div className="mx-auto my-8 grid max-w-5xl overflow-hidden rounded-3xl border border-line bg-surface shadow-xl md:my-12 md:grid-cols-[1fr_1.05fr]">
      {/* Brand panel */}
      <aside
        className="relative hidden min-h-[560px] flex-col justify-between p-9 text-[#fbf3ea] md:flex"
        style={{
          backgroundImage: `linear-gradient(160deg, rgba(20,10,5,.55), rgba(20,10,5,.88)), url(${photo ?? ""})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundColor: "#2a1a12",
        }}
      >
        <p className="flex items-center gap-2 font-display text-2xl font-semibold"><Coffee className="h-6 w-6" aria-hidden /> Coffee Ghar</p>
        <div>
          <p className="font-display text-4xl italic leading-tight">Kaapi, ghar jaisi.</p>
          <p className="mt-3 max-w-xs text-[#e8dccd]">Single-estate Indian coffee, roasted to order and delivered to your door.</p>
          <ul className="mt-7 space-y-3 text-sm">
            {[{ Icon: Leaf, t: "Roasted to order, within 48 hours" }, { Icon: Truck, t: "Free shipping across India over ₹999" }, { Icon: ShieldCheck, t: "Demo store: no real payment is taken" }].map(({ Icon, t }) => (
              <li key={t} className="flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-full bg-white/15"><Icon className="h-4 w-4" aria-hidden /></span>{t}</li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Form panel */}
      <div className="p-6 sm:p-10">
        <p className="mb-5 flex items-center gap-2 font-display text-xl font-semibold md:hidden"><Coffee className="h-5 w-5 text-accent" aria-hidden /> Coffee Ghar</p>
        <h1 className="text-4xl">{login ? "Welcome back" : "Create your account"}</h1>
        <p className="mt-2 text-ink2">{login ? "Sign in to check out faster and track your orders." : "Join to save your orders and check out in a few taps."}</p>

        <form onSubmit={(e) => { e.preventDefault(); m.mutate(undefined); }} className="mt-7 space-y-4" noValidate>
          {!login && <IconField label="Full name" icon={User} error={fe("name")} autoComplete="name" required value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} placeholder="Asha Rao" />}
          <IconField label="Email" icon={Mail} type="email" error={fe("email")} autoComplete="email" required autoFocus value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} placeholder="you@example.com" />
          <IconField
            label="Password" icon={Lock} type={show ? "text" : "password"} error={fe("password")} hint={login ? undefined : "At least 8 characters"}
            autoComplete={login ? "current-password" : "new-password"} required value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} placeholder="Your password"
            right={
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-ink2 hover:bg-surface2">
                {show ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
              </button>
            }
          />
          {err && !err.details && (
            <p role="alert" className="flex items-start gap-2 rounded-xl border border-bad/40 bg-bad/10 p-3 text-sm text-bad"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />{err.message}</p>
          )}
          <Button type="submit" className="w-full min-h-12 text-base" disabled={m.isPending}>
            {m.isPending ? (<><span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden /> Please wait</>) : login ? "Sign in" : "Create account"}
          </Button>
        </form>

        <p className="mt-5 text-center text-ink2">
          {login ? "New to Coffee Ghar? " : "Already have an account? "}
          <Link className="font-semibold text-accent hover:underline" href={`${login ? "/register" : "/login"}${q}`}>{login ? "Create an account" : "Sign in"}</Link>
          <span className="mx-2" aria-hidden>·</span>
          <Link className="hover:text-ink hover:underline" href="/products">Continue as guest</Link>
        </p>

        {login && (
          <div className="mt-7 rounded-2xl bg-surface2 p-4">
            <p className="text-sm font-semibold">Try it in one click</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {demos.map((d) => (
                <button
                  key={d.label}
                  type="button"
                  disabled={m.isPending}
                  onClick={() => { setV({ ...v, email: d.email, password: d.password }); m.mutate({ email: d.email, password: d.password }); }}
                  className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3 text-left transition hover:-translate-y-0.5 hover:border-accent hover:shadow-md disabled:opacity-50"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accentsoft text-accent"><d.Icon className="h-4 w-4" aria-hidden /></span>
                  <span className="text-sm"><b className="block">{d.label}</b><span className="text-ink2">{d.sub}</span></span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-ink2">Customer: customer@coffeeghar.test / Demo#12345 · Admin: admin@coffeeghar.test / Admin#12345</p>
          </div>
        )}
      </div>
    </div>
  );
}
