# Coffee Ghar: system design note

## 1. Architecture

```
Browser (React 19, Next.js App Router, TanStack Query, Zustand cart)
   │  fetch /api/*  (JSON, httpOnly session cookie)
   ▼
Next.js route handlers  ──►  src/server/* (domain logic)  ──►  Prisma  ──►  PostgreSQL
   (thin: auth + parse)        auth · pricing · orders · catalog
```

- **One deployable.** Next.js serves the storefront, admin dashboard and the REST API. A separate NestJS service would add a network hop and a second deploy for no benefit at this size. The domain logic lives in `src/server/`, which has no Next.js imports except `auth.ts` (cookies), so it could be lifted into a standalone service later.
- **Routes are thin.** A route authenticates, validates with Zod, calls one domain function, and returns JSON. Errors are thrown as `ApiError` and turned into one envelope by the `route()` wrapper.
- **The cart is client state.** The browser stores only `{productId, quantity}[]` and a coupon code (Zustand + localStorage). `POST /api/cart/price` returns authoritative lines, discount, shipping, total and stock warnings. Guests can browse and fill a cart; sign-in is needed at checkout.
- **Rendering.** Home and product pages are server components that read the DB directly. Listing, cart, checkout, orders and admin are client components driven by TanStack Query with loading, empty and error states.

## 2. Data model

| Table | Purpose | Key constraints |
|---|---|---|
| `User` | customers and admins | `email` unique, `role` enum |
| `Category` | grouping | `slug` unique |
| `Product` | catalogue and stock | `slug` unique, **`CHECK (stock >= 0)`**, `CHECK (priceCents >= 0)`, indexes on `(categoryId, active)`, `(featured, active)`, `priceCents`, `createdAt` |
| `Coupon` | `PERCENT` or `FIXED` | `code` unique, min spend, global cap `maxUses`, `perUserLimit`, `expiresAt` |
| `CouponRedemption` | who used what | one per order (`orderId` unique) |
| `Order` | header and totals | `number` unique, **`UNIQUE (userId, idempotencyKey)`**, status and payment enums |
| `OrderItem` | **snapshot** of name and unit price at purchase | `CHECK (quantity > 0)` |
| `PaymentEvent` | webhook ledger | **`eventId` unique** |

Money is stored as integer paise (INR; 100 paise = ₹1). Order lines snapshot name and price so later catalogue edits never rewrite history. Products are soft-deleted (`active=false`) because past orders reference them.

## 3. API design

REST + JSON; full reference in `public/openapi.json` (Swagger UI at `/api-docs`).

- Catalog: `GET /api/products` (q, category, sort, inStock, page, pageSize), `GET /api/products/:slug`, `GET /api/categories`
- Cart: `POST /api/cart/price`
- Checkout/orders: `POST /api/checkout` (requires `Idempotency-Key`), `GET /api/orders`, `GET /api/orders/:id`, `POST /api/orders/:id/cancel`, `POST /api/orders/:id/pay` (mock), `POST /api/webhooks/payment` (HMAC-signed)
- Auth: `register`, `login`, `logout`, `me`
- Admin (`ADMIN` only): `stats`, `products` CRUD + `products/:id/stock`, `orders` + `orders/:id/status`, `customers`

**Errors** always look like `{ "error": { "code": "OUT_OF_STOCK", "message": "…", "details": [...] } }`:
`400` validation / bad JSON, `401` not signed in, `403` wrong role, `404` missing (and also another user's order), `409` conflict (`OUT_OF_STOCK`, `EMAIL_TAKEN`, `SLUG_TAKEN`), `422` business-rule failure (`INVALID_COUPON`, `INVALID_TRANSITION`, `PRODUCT_UNAVAILABLE`), `500` unexpected (message hidden, logged).

## 4. Security

- **Passwords** hashed with argon2id. Login returns the same message for unknown email and wrong password.
- **Sessions** are a signed HS256 JWT (7 days) in an `httpOnly`, `SameSite=Lax`, `Secure`-in-production cookie. The role is **re-read from the DB on every request**, so demoting an admin takes effect immediately.
- **Authorization** is enforced in the API (`requireUser` / `requireAdmin`), and again in the `/admin` layout so non-admins never receive admin pages. Public registration can only create `CUSTOMER`. Other users' orders return 404.
- **Never trust the client.** Prices, discounts, shipping and totals are recomputed on the server; quantities are validated (1–20, integer); `?next=` redirects are restricted to same-site paths.
- **Input** is validated by Zod on every endpoint; Prisma parameterises every query (the two raw queries use tagged templates).
- **Secrets** live in environment variables only (`.env` is git-ignored; `.env.example` has names, not values). The mock payment webhook verifies an HMAC with `timingSafeEqual`.
- **Known gaps:** no rate limiting on login, no CSRF token beyond `SameSite=Lax`, no email verification. Listed under “next steps” below.

## 5. Inventory consistency: the last unit

Two customers buy the final unit at the same moment.

Checkout runs **inside one database transaction**, and reserving stock is a single atomic statement:

```sql
UPDATE "Product" SET stock = stock - $qty
WHERE id = $id AND active AND stock >= $qty;   -- Prisma: updateMany({ where: { stock: { gte } } })
```

PostgreSQL takes a row lock for the update. The second transaction waits for the first to commit, re-evaluates `stock >= 1` against the new value `0`, matches **zero rows**, and the code throws `409 OUT_OF_STOCK`, which rolls back the whole transaction (no order, no coupon use). There is no read-then-write window, so no explicit `SELECT … FOR UPDATE` or retry loop is required. `CHECK (stock >= 0)` is a last-resort backstop.

Supporting details:
- Lines are locked in a stable `productId` order so two multi-item carts cannot deadlock.
- A limited coupon is claimed the same way (`UPDATE … WHERE usedCount < maxUses`), so a capped coupon cannot be over-redeemed either.
- **Idempotency:** `POST /api/checkout` needs an `Idempotency-Key`. `UNIQUE (userId, idempotencyKey)` makes a double-click or retry return the original order; if two identical requests race, the unique index picks one winner and the loser re-reads it.
- **Payment callbacks:** each provider event carries an id stored in `PaymentEvent.eventId` (unique). A duplicate delivery hits the unique index, is acknowledged with `200 {duplicate:true}`, and changes nothing. Paying an already-paid order is also a no-op, and paying a cancelled order is refused.
- **Cancel** returns stock and the coupon use inside one transaction, guarded by `UPDATE … WHERE status = <previous>` so two simultaneous status changes cannot both apply.
- Tests: `src/server/__tests__/checkout.test.ts` fires 2 buyers at 1 unit and 10 buyers at 3 units and asserts exact outcomes.

## 6. Scaling to 100k+ products and 10k concurrent users

Likely bottlenecks, in order, and what I would change:

1. **Search.** `ILIKE '%term%'` cannot use a b-tree index. Short term: `pg_trgm` GIN index on `name`. At 100k+ products with typo tolerance, facets and ranking, move to Meilisearch/Typesense/Elasticsearch fed by an outbox or change stream. Switch deep `OFFSET` pagination to keyset (cursor) pagination.
2. **Read load.** Catalogue reads are ~95% of traffic and highly cacheable: CDN or ISR for home, category and product pages with on-demand revalidation when an admin edits a product; Redis for category counts and listing results; keep stock out of the cached HTML and fetch it client-side.
3. **Connections.** Serverless and many app instances exhaust Postgres connections: put PgBouncer / Neon's pooler in front (already used via `pgbouncer=true`), add a read replica for catalogue queries.
4. **Hot rows.** One viral product serialises checkouts on its row lock. Options: keep the transaction tiny (it is), move reservation to Redis (`DECR` with a Lua script) with the DB as the source of truth, or shard stock into N buckets for flash sales. Reserve-then-pay with a TTL hold instead of decrementing at order creation.
5. **Write path and side effects.** Move email, invoices and webhook fan-out to a queue (BullMQ / SQS) so checkout latency stays flat. Add an outbox table so events are never lost.
6. **Admin aggregates.** `stats` computes live aggregates; at scale use materialised views or a rollup table updated by events.
7. **Operations.** Rate limiting and bot protection on auth and checkout, structured logging with request ids, error tracking (Sentry), p95 and DB-lock-wait dashboards, load testing the checkout path with k6, and a blue/green migration policy (expand → migrate → contract).
