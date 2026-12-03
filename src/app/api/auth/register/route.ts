import { db } from "@/lib/db";
import { hashPassword, startSession } from "@/server/auth";
import { conflict, parseJson, route } from "@/server/errors";
import { registerSchema } from "@/server/schemas";

export const POST = route(async (req: Request) => {
  const body = await parseJson(req, registerSchema);
  if (await db.user.findUnique({ where: { email: body.email } })) {
    throw conflict("EMAIL_TAKEN", "An account with this email already exists");
  }
  // Public sign-up can only ever create CUSTOMER accounts.
  const user = await db.user.create({
    data: { name: body.name, email: body.email, passwordHash: await hashPassword(body.password), role: "CUSTOMER" },
    select: { id: true, name: true, email: true, role: true },
  });
  await startSession(user);
  return Response.json({ user }, { status: 201 });
});
