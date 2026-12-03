// Local-only helper: clears orders and places a few demo orders through the real API.
import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
await db.paymentEvent.deleteMany(); await db.couponRedemption.deleteMany(); await db.orderItem.deleteMany(); await db.order.deleteMany();
await db.coupon.updateMany({ data: { usedCount: 0 } });
await db.$disconnect();
const B = process.env.BASE ?? "http://localhost:3107";
let cookie = "";
const call = async (m, p, body, h = {}) => { const r = await fetch(B + p, { method: m, headers: { "content-type": "application/json", cookie, ...h }, body: body ? JSON.stringify(body) : undefined }); const sc = r.headers.get("set-cookie"); if (sc) cookie = sc.split(";")[0]; return [r.status, await r.json().catch(() => null)]; };
await call("POST", "/api/auth/login", { email: "customer@coffeeghar.test", password: "Demo#12345" });
const find = async (q) => (await call("GET", `/api/products?q=${encodeURIComponent(q)}`))[1].items[0].id;
const addr = { line1: "12, 3rd Cross, Indiranagar", city: "Bengaluru", state: "Karnataka", postalCode: "560038", country: "India" };
const place = async (name, items, coupon, pay) => {
  const [s, o] = await call("POST", "/api/checkout", { customerName: name, customerEmail: "customer@coffeeghar.test", address: addr, items, couponCode: coupon }, { "idempotency-key": "demo-" + Math.random().toString(36).slice(2) });
  if (pay) await call("POST", `/api/orders/${o.order.id}/pay`, null, { "idempotency-key": "pay-" + Math.random().toString(36).slice(2) });
  console.log(s, o.order?.number, o.order?.totalCents / 100);
  return o.order;
};
const a = await place("Rohan Customer", [{ productId: await find("Chikmagalur"), quantity: 2 }, { productId: await find("Brass Filter"), quantity: 1 }], "WELCOME10", true);
const b = await place("Rohan Customer", [{ productId: await find("House Espresso"), quantity: 1 }, { productId: await find("Davara") , quantity: 2 }], null, true);
await place("Rohan Customer", [{ productId: await find("Hand Grinder, Steel"), quantity: 1 }], "GHAR100", false);
cookie = "";
await call("POST", "/api/auth/login", { email: "admin@coffeeghar.test", password: "Admin#12345" });
await call("PATCH", `/api/admin/orders/${a.id}/status`, { status: "SHIPPED" });
