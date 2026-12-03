# Coffee Ghar

**Coffee Ghar** is a production-minded mini e-commerce platform for a fictional Indian specialty-coffee brand (single-estate beans from Chikmagalur, Coorg and Araku, South Indian filter-coffee kits, brewers and grinders, priced in ₹): customer storefront, admin dashboard, REST API, PostgreSQL persistence, auth with roles, and transactional checkout that is safe under concurrency.

> Built as a full-stack engineering take-home. **Payments are a clearly labelled mock**: no real card details are ever collected.

| | |
|---|---|
| **Live app** | https://coffee-ghar.vercel.app |
| **Admin dashboard** | https://coffee-ghar.vercel.app/admin (use the admin demo login below) |
| **API docs** | https://coffee-ghar.vercel.app/api-docs (Swagger UI) · raw spec: [`public/openapi.json`](public/openapi.json) |
| **System design note** | [`docs/SYSTEM_DESIGN.md`](docs/SYSTEM_DESIGN.md) |
| **Project story and docs site** | https://coffee-ghar-story.vercel.app (source in [`betadoc/`](betadoc/)) |
| **Report** | [`docs/Coffee-Ghar-Report.docx`](docs/Coffee-Ghar-Report.docx) |
| **Presentation** | [`docs/Coffee-Ghar-Presentation.pptx`](docs/Coffee-Ghar-Presentation.pptx) |

## Demo credentials

| Role | Email | Password |
|---|---|---|
| Customer | `customer@coffeeghar.test` | `Demo#12345` |
| Admin | `admin@coffeeghar.test` | `Admin#12345` |

These are fictional demo accounts created by the seed script. Coupons to try: `WELCOME10` (10% off), `GHAR100` (₹100 off over ₹1,000), `FESTIVE25` (25% off over ₹4,000), `EXPIRED20` (expired, to see the error).

Two products exist to exercise stock edge cases: **Reserve Geisha Lot** (exactly 1 left) and **Retired Glaze Mug** (sold out).

## Assignment checklist

Mapped to the take-home brief (section numbers refer to the PDF).

**2A. Storefront:** home with categories, featured products and promo ✅ · listing with search, category filter, sort, pagination ✅ · product details with stock status (no variants, see assumptions) ✅ · cart with add, remove, quantities, subtotal, discount, shipping, total ✅ · checkout with customer details, address, summary and a clearly labelled mock payment ✅ · order confirmation, history and details ✅

**2B. Admin:** overview metrics (revenue, orders, customers, products, revenue trend) ✅ · product create, view, edit, deactivate ✅ · inventory view and update ✅ · order list and status updates ✅ · customer list and detail ✅ · admin-only access (API and page guard) ✅

**2C. Backend:** APIs for products, customers, cart, checkout, orders ✅ · Zod validation with one error envelope ✅ · search, filter, sort, pagination ✅ · stock and prices re-validated on the server ✅ · atomic order creation and inventory update ✅ · coupons with validation rules ✅ · order lifecycle with transition rules ✅ · JWT auth with customer and admin roles ✅

**Required scenario (last unit, two buyers):** implemented and tested, see [how it is prevented](#how-the-last-unit-race-is-prevented-short-version) and the `last unit` tests.

**5. Submission:** live URL ✅ · GitHub repository ✅ · this README ✅ · `.env.example` (no secrets committed) ✅ · `Dockerfile` and `docker-compose.yml` ✅ · migrations and seed data ✅ · OpenAPI spec and Swagger UI ✅ · [system design note](docs/SYSTEM_DESIGN.md) ✅ · demo credentials above ✅ · known limitations below ✅

**6. Evaluation rubric, and where to look**

| Criterion (weight) | Where it is addressed |
|---|---|
| Code quality and architecture (20%) | Thin route handlers, domain logic in `src/server/`, Zod schemas, typed Prisma; see [Project structure](#project-structure) |
| Backend and database engineering (20%) | `prisma/schema.prisma`, CHECK and unique constraints in the migration, indexes, 25 endpoints in `public/openapi.json` |
| UI/UX and frontend quality (20%) | Responsive, light and dark themes, skeletons, empty and error states, toasts, sticky mobile add-to-cart, checkout stepper |
| Business logic and edge cases (15%) | `src/server/pricing.ts` and `orders.ts`: coupons, lifecycle, last unit, idempotency, rollback |
| Deployment and DevOps (10%) | Vercel + Neon, `Dockerfile`, `docker-compose.yml`, `.env.example`, migrations run on deploy |
| System design and documentation (10%) | [`docs/SYSTEM_DESIGN.md`](docs/SYSTEM_DESIGN.md), this README, report, presentation |
| Testing (5%) | 13 Vitest tests on real Postgres, including race conditions |

**7. Follow-up discussion prep:** architecture and schema (design note §1 to §3) · checkout and inventory demo (admin inventory page plus the Reserve Geisha Lot with exactly 1 left) · last-item race (§5) · idempotency and duplicate payment callbacks (`Idempotency-Key`, `PaymentEvent.eventId`) · bottlenecks and scale (§6) · small change walkthrough: `src/lib/format.ts` and `src/server/pricing.ts` are the smallest places to start.

## What's inside

**Storefront** – home with categories, featured products and promo · product listing with search, category filter, in-stock filter, sorting and pagination (state lives in the URL) · product detail with stock status · cart with quantity editing, coupon, free-shipping nudge, server-priced totals · checkout (contact, address, mock payment) · order confirmation, history and detail with progress timeline, pay and cancel.

**Admin** (`/admin`, admins only) – overview metrics (revenue, orders, customers, products, orders by status, low stock, recent orders) · product create, edit, activate/deactivate · inventory (set stock or ±adjust, low-stock filter) · orders (search, filter, status transitions) · customers (list, spend, order history).

**Backend** – REST API with Zod validation, one error envelope, argon2 + JWT cookie sessions, role-based authorization, coupon rules, an order state machine, idempotent checkout and payment callbacks, and an atomic stock reservation. See the [design note](docs/SYSTEM_DESIGN.md) for the reasoning.

**Quality** – responsive down to 390 px, light and dark themes, loading skeletons, empty states, error states with retry, toasts, sticky mobile add-to-cart, PIN-based delivery estimate, one-click demo login, keyboard-accessible controls, 16 px base text, skip link, `prefers-reduced-motion` respected.

## Tech stack and why

| Area | Choice | Why |
|---|---|---|
| Framework | **Next.js 16 (App Router) + React 19 + TypeScript** | One deployable for UI and API; server components for fast first paint |
| Database | **PostgreSQL** (Neon in production) | Real transactions, row locks, `CHECK` and unique constraints |
| ORM | **Prisma 6** | Typed queries, migrations in the repo |
| Validation | **Zod** | One schema = parsing, types and field-level error messages |
| Auth | **argon2 + jose (JWT in httpOnly cookie)** | No third-party dependency; role re-read from DB each request |
| UI | **Tailwind CSS 4**, lucide icons, design tokens in `globals.css` | Small and consistent; light and dark tokens |
| Client state | **TanStack Query** (server data) + **Zustand** (cart) | Caching, retries and loading states vs. persisted local cart |
| Tests | **Vitest** against a real Postgres | The concurrency guarantees are only meaningful on a real database |
| Delivery | **Docker + Compose**, Vercel | One-command local run; managed deploy |

## Quick start

### Option A: Docker (recommended, real Postgres)

```bash
git clone <this repo> && cd coffee-ghar
docker compose up --build
# open http://localhost:3000
```

The container applies migrations, seeds the demo data, then starts the app.

### Option B: Node + your own Postgres

Prerequisites: **Node 20+** (22 recommended), **PostgreSQL 14+**.

```bash
npm install
cp .env.example .env          # then edit DATABASE_URL, DIRECT_URL, AUTH_SECRET
npm run db:migrate            # applies prisma/migrations
npm run db:seed               # idempotent demo data
npm run dev                   # http://localhost:3000
```

Generate a secret with `openssl rand -hex 32` (or `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`).

### Option C: no Postgres or Docker installed

`npm run db:dev` starts [PGlite](https://pglite.dev) (Postgres compiled to WASM) on `127.0.0.1:54329`. Use the URL shown in `.env.example`, then run migrate and seed as above. PGlite handles one connection at a time, so use Option A or B when you want to observe real lock contention.

## Environment variables

| Name | Required | Description |
|---|---|---|
| `DATABASE_URL` | yes | Postgres connection string. In serverless, use the **pooled** URL |
| `DIRECT_URL` | yes | Direct (non-pooled) URL used by `prisma migrate` |
| `AUTH_SECRET` | yes | ≥ 16 chars; signs session JWTs and the mock payment webhook |
| `PAYMENT_WEBHOOK_SECRET` | no | Overrides `AUTH_SECRET` for webhook signing |

Never commit real values: `.env` is git-ignored; `.env.example` lists the names only.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run db:migrate` | `prisma migrate deploy` |
| `npm run db:seed` | Seed categories, products, coupons and demo users |
| `npm test` | Vitest suite (uses `DATABASE_URL`; it creates uniquely-tagged rows and deletes them afterwards) |
| `npm run lint` | ESLint |

## Tests

`src/server/__tests__/checkout.test.ts` covers the rules that matter most:

- **Last unit:** two simultaneous buyers, 1 unit → exactly one order, the other gets `409 OUT_OF_STOCK`, stock ends at 0
- **Burst:** 10 buyers, 3 units → exactly 3 succeed, never oversold
- Atomicity: a failing second line rolls back the first line's stock deduction
- **Idempotency:** same key twice (sequential and parallel) → one order, one stock deduction
- Server-side pricing and price snapshot on order lines
- Coupon validation (expired, minimum spend, global cap, per-user limit), including a capped coupon under simultaneous buyers
- Order lifecycle transitions; cancel restocks and releases the coupon
- Payment webhook idempotency; no payment on cancelled orders

## Project structure

```
prisma/
  schema.prisma        data model + indexes
  migrations/          SQL migrations (includes CHECK constraints)
  seed.ts              demo data
src/
  app/
    api/               thin route handlers (auth, products, cart, checkout, orders, admin, webhooks)
    admin/             dashboard pages (server-side admin guard in layout.tsx)
    products/ cart/ checkout/ orders/ login/ register/ api-docs/
    art/[kind]/        generated SVG product illustrations (no external images)
  components/          ui primitives, header/footer, product card, order views
  lib/                 db client, money helpers, API client, cart store, quote hook
  server/              domain logic: auth, pricing & coupons, orders (checkout, transitions, payments), catalog, schemas, errors
public/openapi.json    API specification
docs/SYSTEM_DESIGN.md  architecture, data model, API, security, concurrency, scaling
```

## How the last-unit race is prevented (short version)

Stock is reserved with one atomic statement inside the checkout transaction:

```sql
UPDATE "Product" SET stock = stock - $qty WHERE id = $id AND stock >= $qty;
```

Postgres locks the row, so the second buyer waits, re-checks `stock >= qty`, matches zero rows, and the whole transaction rolls back with `409 OUT_OF_STOCK`. A `CHECK (stock >= 0)` constraint is the backstop, `Idempotency-Key` + a unique index make retries safe, and payment callbacks are deduplicated on a unique `eventId`. Details in [docs/SYSTEM_DESIGN.md](docs/SYSTEM_DESIGN.md#5-inventory-consistency-the-last-unit).

## Assumptions and decisions

- Single currency (**INR, ₹**). Money is stored as integer paise (the fields are still named `*Cents`); display uses the `en-IN` locale (lakh grouping). Flat ₹49 shipping, free at ₹999 and above after discounts. Prices are shown GST-inclusive; no separate tax lines.
- No product variants: each product has one SKU and one stock number (the brief makes variants optional).
- Guests may browse and build a cart; **sign-in is required at checkout** so orders have an owner.
- Stock is decremented when the order is **created** (not at payment); cancelling a pending or confirmed order returns it.
- A customer may cancel only a `PENDING` order; admins drive the rest of the lifecycle: `PENDING → CONFIRMED → SHIPPED → DELIVERED`, cancellation allowed from `PENDING` and `CONFIRMED`.
- The mock payment marks an order paid and moves `PENDING → CONFIRMED`. Real providers would call `POST /api/webhooks/payment` (HMAC signed); that endpoint is implemented and tested.
- Product images are real photographs from Unsplash (free under the Unsplash License), hot-linked from `prisma/photos.ts`; `/art/<kind>` generated illustrations remain as an offline fallback.

## Known limitations and next steps

- No rate limiting or lockout on login, no email verification or password reset (needs an email provider).
- No CSRF token beyond `SameSite=Lax` cookies.
- Search is `ILIKE`; a `pg_trgm` index or a search engine is the next step (see the scaling section in the design note).
- Cart is local to the browser and does not follow a user across devices.
- No end-to-end browser tests (Playwright) or CI yet; unit and integration tests cover the domain logic.
- Admin cannot yet manage categories or coupons from the UI (seeded only).
- The Vitest suite was developed against PGlite (single connection) and then **verified against Neon Postgres (13/13 passing)**, where real row-lock contention applies. Point `DATABASE_URL` at a real Postgres to reproduce.

## Deployment (Vercel + Neon)

1. Create a Neon Postgres database (or add the Neon integration from the Vercel Marketplace).
2. In Vercel set `DATABASE_URL` (pooled, with `?sslmode=require`), `DIRECT_URL` (direct) and `AUTH_SECRET`.
3. Run migrations and the seed once against that database: `npm run db:migrate && npm run db:seed`.
4. `vercel --prod`. The build runs `prisma generate && next build`.

## License

MIT, for evaluation and educational use. All products, brand and people are fictional.
