import { PrismaClient } from "@prisma/client";

/** Neon's pooled host (-pooler) runs PgBouncer, which Prisma needs told about. */
function datasourceUrl() {
  const url = process.env.DATABASE_URL;
  if (url && url.includes("-pooler") && !url.includes("pgbouncer=")) {
    return url + (url.includes("?") ? "&" : "?") + "pgbouncer=true";
  }
  return url;
}

const g = globalThis as unknown as { prisma?: PrismaClient };
export const db = g.prisma ?? new PrismaClient({ datasourceUrl: datasourceUrl() });
if (process.env.NODE_ENV !== "production") g.prisma = db;
