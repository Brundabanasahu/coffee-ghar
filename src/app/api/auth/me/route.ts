import { currentUser } from "@/server/auth";
import { route } from "@/server/errors";

export const GET = route(async () => ({ user: await currentUser() }));
