"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card, Field, Input, Select } from "@/components/ui";
import { api, ClientApiError } from "@/lib/api";

type Form = { name: string; slug: string; description: string; categoryId: string; imageUrl: string; price: string; compareAt: string; stock: string; featured: boolean; active: boolean };
export type ProductRecord = { id: string; name: string; slug: string; description: string; categoryId: string; imageUrl: string; priceCents: number; compareAtCents: number | null; stock: number; featured: boolean; active: boolean };

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
const blank: Form = { name: "", slug: "", description: "", categoryId: "", imageUrl: "/art/mug?hue=25", price: "", compareAt: "", stock: "0", featured: false, active: true };

export function ProductForm({ product }: { product?: ProductRecord }) {
  const router = useRouter();
  const qc = useQueryClient();
  const cats = useQuery({ queryKey: ["categories"], queryFn: () => api<{ categories: { id: string; name: string }[] }>("/api/categories") });
  const [f, setF] = useState<Form>(
    product
      ? { name: product.name, slug: product.slug, description: product.description, categoryId: product.categoryId, imageUrl: product.imageUrl, price: (product.priceCents / 100).toFixed(2), compareAt: product.compareAtCents ? (product.compareAtCents / 100).toFixed(2) : "", stock: String(product.stock), featured: product.featured, active: product.active }
      : blank,
  );
  const [slugTouched, setSlugTouched] = useState(!!product);

  const save = useMutation({
    mutationFn: () => {
      const body = {
        name: f.name, slug: f.slug, description: f.description, categoryId: f.categoryId || cats.data?.categories[0]?.id, imageUrl: f.imageUrl,
        priceCents: Math.round(Number(f.price) * 100), compareAtCents: f.compareAt ? Math.round(Number(f.compareAt) * 100) : null,
        stock: Number(f.stock), featured: f.featured, active: f.active,
      };
      return product ? api(`/api/admin/products/${product.id}`, { method: "PATCH", json: body }) : api("/api/admin/products", { method: "POST", json: body });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-products"] }); router.push("/admin/products"); },
  });
  const err = save.error instanceof ClientApiError ? save.error : null;
  const fe = (p: string) => err?.details?.find((d) => d.path === p)?.message;
  const bind = (k: keyof Form) => ({ value: f[k] as string, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF((p) => ({ ...p, [k]: e.target.value })) });

  return (
    <form className="max-w-2xl space-y-5" onSubmit={(e) => { e.preventDefault(); save.mutate(); }} noValidate>
      <h1 className="text-4xl">{product ? "Edit product" : "New product"}</h1>
      <Card className="space-y-4 p-5 sm:p-6">
        <Field label="Name" error={fe("name")}>
          <Input required value={f.name} onChange={(e) => setF((p) => ({ ...p, name: e.target.value, slug: slugTouched ? p.slug : slugify(e.target.value) }))} />
        </Field>
        <Field label="Slug (URL)" error={fe("slug") ?? (err?.code === "SLUG_TAKEN" ? err.message : undefined)}>
          <Input required value={f.slug} onChange={(e) => { setSlugTouched(true); setF((p) => ({ ...p, slug: e.target.value })); }} />
        </Field>
        <Field label="Description" error={fe("description")}>
          <textarea required rows={4} className="w-full rounded-xl border border-line bg-surface px-3.5 py-3 text-base" {...bind("description")} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Category" error={fe("categoryId")}>
            <Select required {...bind("categoryId")}><option value="">Choose…</option>{cats.data?.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
          </Field>
          <Field label="Image path or URL" error={fe("imageUrl")} hint="Seeded art lives at /art/&lt;kind&gt;?hue=0-360"><Input required {...bind("imageUrl")} /></Field>
          <Field label="Price (₹ INR)" error={fe("priceCents")}><Input required inputMode="decimal" {...bind("price")} /></Field>
          <Field label="Compare-at price (optional)"><Input inputMode="decimal" {...bind("compareAt")} /></Field>
          <Field label="Stock" error={fe("stock")}><Input required inputMode="numeric" {...bind("stock")} /></Field>
        </div>
        <label className="flex min-h-10 items-center gap-3"><input type="checkbox" className="h-5 w-5 accent-[var(--accent)]" checked={f.featured} onChange={(e) => setF({ ...f, featured: e.target.checked })} /> Featured on the home page</label>
        <label className="flex min-h-10 items-center gap-3"><input type="checkbox" className="h-5 w-5 accent-[var(--accent)]" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} /> Active (visible in the store)</label>
      </Card>
      {err && !err.details && err.code !== "SLUG_TAKEN" && <p role="alert" className="text-bad">{err.message}</p>}
      <div className="flex gap-3">
        <Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving…" : "Save product"}</Button>
        <Button type="button" variant="ghost" onClick={() => router.push("/admin/products")}>Cancel</Button>
      </div>
    </form>
  );
}
