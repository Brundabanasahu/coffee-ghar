// Local dev database: PGlite (real Postgres compiled to WASM) exposed over TCP.
// Used only when Docker/Postgres are not installed. Production uses Neon Postgres.
// NOTE: PGlite serves one connection at a time, so row-lock contention is only
// exercised on a real Postgres (docker compose / Neon) - see README.
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import path from "node:path";

const dir = path.resolve(import.meta.dirname, "..", ".pgdata-dev");
const db = await PGlite.create(dir);
const server = new PGLiteSocketServer({ db, port: 54329, host: "127.0.0.1" });
await server.start();
console.log("pglite ready on 127.0.0.1:54329");
const stop = async () => {
  await server.stop();
  await db.close();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
