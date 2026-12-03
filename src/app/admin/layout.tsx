import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { EmptyState, LinkButton } from "@/components/ui";
import { currentUser } from "@/server/auth";
import { AdminNav } from "./nav";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Coffee Ghar Admin" } };
export const dynamic = "force-dynamic";

/** Server-side gate: non-admins never receive admin pages (the APIs enforce it again). */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "ADMIN") {
    return (
      <div className="py-16">
        <EmptyState title="Admins only" body="Your account doesn't have access to the dashboard." action={<LinkButton href="/">Back to the store</LinkButton>} />
      </div>
    );
  }
  return (
    <div className="grid gap-6 py-8 md:grid-cols-[200px_1fr] md:gap-10">
      <AdminNav />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
