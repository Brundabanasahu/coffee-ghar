"use client";
import { Boxes, ClipboardList, LayoutDashboard, Package, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/components/ui";

const links = [
  { href: "/admin", label: "Overview", Icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", Icon: Package },
  { href: "/admin/inventory", label: "Inventory", Icon: Boxes },
  { href: "/admin/orders", label: "Orders", Icon: ClipboardList },
  { href: "/admin/customers", label: "Customers", Icon: Users },
];

export function AdminNav() {
  const p = usePathname();
  return (
    <nav aria-label="Admin" className="rounded-2xl bg-[#1b110c] p-2 shadow-lg md:sticky md:top-32 md:self-start md:p-3">
      <p className="hidden px-3 pb-2 pt-1 text-xs font-semibold text-[#b9ad9f] md:block">Dashboard</p>
      <ul className="flex gap-1 overflow-x-auto md:flex-col">
        {links.map(({ href, label, Icon }) => {
          const active = href === "/admin" ? p === "/admin" : p.startsWith(href);
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "flex min-h-11 items-center gap-3 rounded-xl px-4 py-2.5 text-[15px] font-medium",
                  active ? "bg-gradient-to-r from-[#c2502a] to-[#e2733f] text-white shadow-md" : "text-[#d8cdbf] hover:bg-white/10 hover:text-white",
                )}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden /> {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
