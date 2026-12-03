import { db } from "@/lib/db";
import { startSession, verifyPassword } from "@/server/auth";
import { ApiError, parseJson, route } from "@/server/errors";
import { loginSchema } from "@/server/schemas";

export const POST = route(async (req: Request) => {
  const body = await parseJson(req, loginSchema);
  const user = await db.user.findUnique({ where: { email: body.email } });
  // Same message for unknown email and wrong password (no account enumeration).
  if (!user || !(await verifyPassword(user.passwordHash, body.password))) {
    throw new ApiError(401, "INVALID_CREDENTIALS", "Incorrect email or password");
  }
  await startSession(user);
  return { user: { id: user.id, name: user.name, email: user.email, role: user.role } };
});
