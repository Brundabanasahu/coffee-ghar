import { db } from "@/lib/db";
import { requireUser } from "@/server/auth";
import { route } from "@/server/errors";

export const GET = route(async () => {
  const user = await requireUser();
  const orders = await db.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { items: true },
    take: 100,
  });
  return { orders };
});
