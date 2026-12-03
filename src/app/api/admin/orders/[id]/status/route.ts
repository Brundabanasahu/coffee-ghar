import { z } from "zod";
import { requireAdmin } from "@/server/auth";
import { parseJson, route } from "@/server/errors";
import { changeStatus } from "@/server/orders";
import { orderStatus } from "@/server/schemas";

export const PATCH = route(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  await requireAdmin();
  const { id } = await ctx.params;
  const { status } = await parseJson(req, z.object({ status: orderStatus }));
  return { order: await changeStatus(id, status) };
});
