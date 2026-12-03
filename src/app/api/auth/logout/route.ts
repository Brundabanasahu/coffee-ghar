import { endSession } from "@/server/auth";
import { route } from "@/server/errors";

export const POST = route(async () => {
  await endSession();
  return { ok: true };
});
