"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/components/ui";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/inventory", label: "Inventory" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/customers", label: "Customers" },
];

export function AdminNav() {
  const p = usePathname();
  return (
    <nav aria-label="Admin" className="md:sticky md:top-32 md:self-start">
      <ul className="flex gap-1 overflow-x-auto md:flex-col">
        {links.map((l) => {
          const active = l.href === "/admin" ? p === "/admin" : p.startsWith(l.href);
          return (
            <li key={l.href} className="shrink-0">
              <Link href={l.href} aria-current={active ? "page" : undefined} className={cx("block min-h-11 rounded-xl px-4 py-2.5 text-[15px] font-medium", active ? "bg-accentsoft text-accent" : "text-ink2 hover:bg-surface2 hover:text-ink")}>
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
