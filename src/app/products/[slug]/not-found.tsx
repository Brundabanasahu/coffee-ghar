import { EmptyState, LinkButton } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="py-16">
      <EmptyState title="We couldn't find that product" body="It may have been retired. Browse the rest of the shop." action={<LinkButton href="/products">Back to shop</LinkButton>} />
    </div>
  );
}
