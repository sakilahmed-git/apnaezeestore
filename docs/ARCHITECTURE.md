# ApnaEzeeStore — Architecture Decision Record

## Decision

| Concern | Choice | Why |
|---|---|---|
| Framework | **Next.js (App Router) + TypeScript** | One codebase for storefront, Owner Studio, and the API. Server Components for fast mobile loads, server actions/route handlers for real business logic. `CLAUDE.md` already requires Next-friendly code. |
| Database | **PostgreSQL** (Neon/Supabase) | Brands, products, variants, orders, and payments are relational and need transactions (stock, checkout). |
| ORM | **Prisma** | Typed schema, migrations, one source of truth for types. Schema: `prisma/schema.prisma`. |
| Staff auth | **Auth.js (credentials) + bcrypt** | Individual employee logins, lockout after repeated failures, forced password change on first login. |
| Authorization | **Server-side permission checks** (port of `src/lib/permissions.ts`) | UI hiding is cosmetic; every mutation re-checks permissions on the server. |
| Payments | **Razorpay** (UPI/cards/netbanking) + COD | Fits the Indian market. Orders confirmed only by a verified webhook, never by the browser. |
| Styling/motion | Tailwind 4 + `motion` (kept) | Already in the project. Light mode is the default. |
| Hosting | Vercel + Neon | Free tiers to start; no infra to manage. |

## Rules the architecture enforces

1. **Money is integer paise.** No floats anywhere in pricing or totals.
2. **Prices are computed on the server** at checkout from the database. The client cart only sends `variantId + quantity`.
3. **Stock changes go through `StockMovement`** (append-only ledger) inside a transaction. Checkout reserves stock, payment capture commits it, and expiry/failure releases it.
4. **Orders snapshot** product name, SKU, and price in `OrderItem`, so later edits never rewrite history.
5. **Every privileged action writes an `AuditLog` row.** Rows are never updated.
6. **Brand-scoped data.** Every `Product` and `OrderItem` carries a brand, which enables per-brand storefronts, reporting, and commission for external sellers.
7. **Channels are first-class** (`ChannelId`), so mobile apps and marketplaces call the same API instead of a second system.
8. **Honest urgency.** "x left" and countdowns come only from real stock and real campaign dates (`CampaignProduct.dealStockCap`, `Campaign.endsAt`).

## Multi-brand model

- `Brand.tier`: `IN_HOUSE` (ApnaEzee brands), `PARTNER` (official partners), `EXTERNAL` (approved sellers).
- Seller onboarding: public form creates a `BrandApplication` (`SUBMITTED`) → Owner reviews in the Studio queue (`BRANDS_MANAGE`) → approve creates/activates the `Brand`, reject/needs-changes returns a note. Every decision is audited.
- External brands' products start as `PENDING_REVIEW` until approved.

## Deals and seasons (Owner Studio, `CAMPAIGNS_MANAGE`)

- `Campaign` (SEASONAL / FESTIVE / FLASH) with start/end, products, optional deal price and stock cap.
- `Bundle` and `BundleItem` for bundle offers.
- `CartRewardTier` for tiered cart rewards (free shipping, % off, gift).
- `Offer` for verified promo codes (limits, per-customer cap, optional brand scope).

## Migration plan from the current Vite app

The current app is a client-only prototype (localStorage, plaintext passcodes). It keeps working until each piece is replaced.

1. **Foundation (this commit):** schema, seed, env template, this document.
2. Scaffold Next.js App Router around the existing `src/types`, `src/lib`, `src/data`, `src/components` (move, don't rewrite).
3. Auth + server permission guard; replace `EmployeeAccount.passcode`.
4. Catalog, brands, seller applications, Owner approval queue.
5. Server-side pricing engine (campaigns, bundles, reward tiers, promos) + checkout + Razorpay webhook.
6. Customer accounts and order tracking.
7. New visual identity and motion pass; mobile designed separately.

## Setup (first time)

```bash
npm i prisma @prisma/client bcryptjs
npm i -D @types/bcryptjs
cp .env.example .env        # fill DATABASE_URL, DIRECT_URL, SEED_*
npx prisma migrate dev --name init
npx prisma db seed          # needs "prisma": { "seed": "tsx prisma/seed.ts" } in package.json
```

## Permission mapping (client string → schema enum)

`analytics:view → ANALYTICS_VIEW`, `catalog:read → CATALOG_READ`, `catalog:write → CATALOG_WRITE`, `pricing:write → PRICING_WRITE`, `offers:manage → OFFERS_MANAGE`, `orders:read → ORDERS_READ`, `orders:fulfill → ORDERS_FULFILL`, `orders:refund → ORDERS_REFUND`, `suppliers:manage → SUPPLIERS_MANAGE`, `channels:manage → CHANNELS_MANAGE`, `team:manage → TEAM_MANAGE`. New: `BRANDS_MANAGE`, `CAMPAIGNS_MANAGE`.
