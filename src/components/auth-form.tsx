"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { api, ClientApiError } from "@/lib/api";
import { Button, Card, Field, Input } from "./ui";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const qc = useQueryClient();
  const raw = useSearchParams().get("next") ?? "/";
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/"; // never redirect off-site
  const [v, setV] = useState({ name: "", email: "", password: "" });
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

  return (
    <div className="mx-auto max-w-md py-12">
      <h1 className="text-center text-4xl">{login ? "Welcome back" : "Create your account"}</h1>
      <Card className="mt-6 p-6">
        <form onSubmit={(e) => { e.preventDefault(); m.mutate(undefined); }} className="space-y-4" noValidate>
          {!login && <Field label="Full name" error={fe("name")}><Input autoComplete="name" required value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field>}
          <Field label="Email" error={fe("email")}><Input type="email" autoComplete="email" required value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} /></Field>
          <Field label="Password" error={fe("password")} hint={login ? undefined : "At least 8 characters"}>
            <Input type="password" autoComplete={login ? "current-password" : "new-password"} required value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} />
          </Field>
          {err && !err.details && <p role="alert" className="text-sm text-bad">{err.message}</p>}
          <Button type="submit" className="w-full" disabled={m.isPending}>{m.isPending ? "Please wait…" : login ? "Sign in" : "Create account"}</Button>
        </form>
      </Card>
      <p className="mt-5 text-center text-ink2">
        {login ? "New to Coffee Ghar? " : "Already have an account? "}
        <Link className="font-semibold text-accent" href={`${login ? "/register" : "/login"}${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`}>
          {login ? "Create an account" : "Sign in"}
        </Link>
      </p>
      {login && (
        <div className="mt-6 rounded-2xl border border-line bg-surface2 p-4 text-sm text-ink2">
          <p className="font-semibold text-ink">Try it in one click</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              { label: "Use demo customer", email: "customer@coffeeghar.test", password: "Demo#12345" },
              { label: "Use demo admin", email: "admin@coffeeghar.test", password: "Admin#12345" },
            ].map((d) => (
              <Button
                key={d.label}
                type="button"
                variant="secondary"
                disabled={m.isPending}
                onClick={() => { setV({ ...v, email: d.email, password: d.password }); m.mutate({ email: d.email, password: d.password }); }}
              >
                {d.label}
              </Button>
            ))}
          </div>
          <p className="mt-3">Customer: customer@coffeeghar.test / Demo#12345<br />Admin: admin@coffeeghar.test / Admin#12345</p>
        </div>
      )}
    </div>
  );
}
