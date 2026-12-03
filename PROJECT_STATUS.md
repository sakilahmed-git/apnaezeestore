# ApnaEzeeStore — Project Status

Last updated: 2026-12-03 night (IST). Source of truth for hand-offs between accounts.
Rules: see `CLAUDE.md`. Plan: see `docs/ARCHITECTURE.md` ("Migration plan").

## HANDOFF PROTOCOL (every account, every session)

1. Start: read this file and `CLAUDE.md`. Then check the real state (git log, file tree, CodeGraph) before trusting anything here. Do not revert or overwrite another account's work; extend it.
2. Before stopping: update this file. Move finished items to **Done**, list every file you created or changed, say what you verified vs. did not verify, and rewrite **Next steps**. Add your changes to the **Change log** (newest first).
3. Never claim something was tested, built or committed unless a command actually ran. If you only read files, say "read, not run".
4. User rule: NO commits until everything is verified (lint, build, tests, prisma) on the user's machine.

## Current state

- Git: single commit `Initial ApnaEzeeStore project snapshot` (branch `master`). `git status` has NEVER been run by any account (no shell on the project machine), so the uncommitted set is UNKNOWN. Everything under Done is uncommitted unless the user committed it.
- App is still the client-only Vite + React prototype (localStorage, plaintext passcodes). Prototype money is whole currency units (USD formatting). It must keep working.
- Backend foundation (Prisma schema/seed) exists but is not connected: no DB, no generated client, no auth.
- Commerce layer is wired into DATA, TYPES, STORAGE and PERMISSIONS. See Done for what else exists.

## Done

- [x] Step 1: `prisma/schema.prisma`, `prisma/seed.ts`, `.env.example`, `docs/ARCHITECTURE.md`, `package.json` Prisma/bcryptjs deps + `db:*` scripts.
- [x] Commerce layer (pure, no I/O): `src/types/commerce.ts`, `src/lib/commerce.ts`, `src/lib/commerce.test.ts`. Campaign phases, deal pricing, honest urgency cues (real stock <= 10 or real end time within 48h, never fabricated), bundles, cart reward tiers, slugify, seller application validate/submit/review (approval creates an active `external` brand, 1500 bps default commission; reject/needs-changes need a note).
- [x] **Commerce wiring, data layer:**
  - `src/types/store.ts`: `Product.brandId?` (optional); `Permission` += `'brands:manage'`, `'campaigns:manage'`; `StorePersistedState` += `brands`, `brandApplications`, `campaigns`, `bundles`, `rewardTiers`.
  - `src/lib/permissions.ts`: two new `ALL_PERMISSIONS` entries (appear automatically in the Team matrix; owner gets all); merchandiser gets `campaigns:manage`; `canAccessStudioTab` accepts `'brands' | 'campaigns'`.
  - `src/lib/commerce.ts`: `toMinor()` / `fromMinor()` = the ONLY unit boundary between prototype whole units and paise.
  - `src/data/commerceSeed.ts` (new): 3 brands (2 in-house, 1 partner = Tajimi Kiln Works), `PRODUCT_BRAND_IDS` (all 8 products), empty `SEED_BRAND_APPLICATIONS` (no fabricated applicants), live "Winter Edit" campaign (15%, 2026-12-01 to 2027-01-15; lamp capped at 8 deal units, tray, scale), "Desk Setup" bundle (lamp+tray+dock, 10%), reward tiers (free shipping at 150.00, 5% off at 500.00; paise).
  - `src/data/seed.ts`: only the import block and `INITIAL_STORE_STATE` edited (brandId mapped onto products, 5 new fields).
  - `src/lib/storage.ts`: `loadPersistedState` falls back to seed for the 5 new fields.
  - `src/lib/commerceSeed.test.ts` (new): seed integrity, expected prices (lamp 295.00 -> 250.75; Desk Setup 548.00 -> 493.20), tier threshold = prototype free shipping 150, `toMinor` float safety.

- [x] **Unified pricing integration (cart + orders), found on disk and finished this session:**
  - `src/types/store.ts`: `Order` already has optional `dealSavings`, `bundleDiscount`, `rewardDiscount` (the "paused at Order type" work was in fact already written).
  - `src/lib/pricing.ts`: `calculateCart(..., nowIso?, commerce?)` is the AUTHORITATIVE pricing path. Precedence: campaign deal price per unit (deal-stock cap shared across lines) -> bundles on complete sets (post-deal prices) -> reward tier money-off -> promo code (clamped so payable >= 0) -> shipping (free only via a `free_shipping` tier when commerce is passed; without `commerce` the old prototype threshold applies).
  - `src/lib/orders.ts`: `executeOrderPlacement` takes `commerce`, snapshots deal-adjusted unit prices, writes the three new Order fields, returns `updatedCampaigns` (dealSold advanced).
  - `src/lib/dealPricing.test.ts`: 9 tests covering `calculateCart` + `executeOrderPlacement` with deals (the file name is misleading; it does not test `dealPricing.ts`). This session fixed one wrong expectation (bundle discount 21 -> 13, hand-calculated: avg p1 80 + p2 50 = 130, 10%).
  - NEW this session, `src/App.tsx`: builds a memoised `commerce` context from `store.campaigns/bundles/rewardTiers`, passes it to the bag count (`bagSummary`), to `executeOrderPlacement`, and to `BagCheckoutDrawer`; persists `campaigns: result.updatedCampaigns` after an order so deal caps actually deplete.
  - NEW this session, `src/components/storefront/BagCheckoutDrawer.tsx`: optional `commerce` prop passed to `calculateCart`; line items show struck-through base price + "Deal xN"; footer shows deal savings, each applied bundle, bag reward, promo; free-shipping progress is now driven by `calc.freeShippingRemaining` (no longer the hard-coded constant) and no longer says "Add $0.00" when no free-shipping tier is left.
  - `src/lib/dealPricing.ts` is NOT wired in anywhere (an earlier standalone draft with a different precedence). Header comment added; decide: reconcile or delete. Do not import it.
  - `package.json`: added `test` (`tsx --test "src/lib/*.test.ts"`) and `db:validate` scripts.

## Verified (commands that actually ran)

- In a Linux sandbox (Node 22, `tsx --test`): 16/16 tests pass (9 in `commerce.test.ts`, 7 in `commerceSeed.test.ts`). `tsc --noEmit --strict` passes on `commerce.ts`, `commerceSeed.ts`, `commerce.test.ts`.
- CAVEAT: the sandbox cannot see `C:\Projects\apnaezeestore`. It ran hand-copied reformatted copies and a STUB `data/seed.ts` (real 8 product ids/prices). The `INITIAL_STORE_STATE` and brand-coverage tests were NOT run against the real `seed.ts`.

## NOT verified (no shell on the project machine; nobody has run these)

- THIS SESSION (Claude with Filesystem + CodeGraph only, no shell): every edit above was made by reading code, not by running it. `npm install`, `npm test`, `npm run lint`, `npm run build`, `npx prisma validate/generate` and `git status` were NOT run and NOTHING was committed. The edits to `App.tsx` and `BagCheckoutDrawer.tsx` are untyped-checked; the new `dealPricing.test.ts` expectation was hand-calculated only.

- `npm install`, `npx prisma validate/generate`, `npm run lint` (tsc), `npm run build`, `store.test.ts`, real-file runs of the commerce tests, `git status`.
- Risk to check first: whole-app `tsc`. New required fields on `StorePersistedState` could break hand-built state objects (CodeGraph shows only `App.tsx`, `seed.ts`, `storage.ts` use the type; `App.tsx` spreads `prev`). `StoreStudio.tsx` was not read; the `Permission` union only grew.
- `get_file_info` (Filesystem MCP) hung in an earlier session; avoid it.

## Known gaps / decisions

1. Units: prototype = whole units (USD); commerce = paise. Convert only via `toMinor/fromMinor`. `formatCurrency` is hardcoded USD; move to INR with the paise migration.
2. Previously saved localStorage products lack `brandId` (storage keeps saved products). Treat missing as "unassigned" or backfill from `PRODUCT_BRAND_IDS`.
3. Pricing precedence (campaign/bundle price, promo code, reward tier, shipping) was not yet designed when this section was written; see Next steps and the Change log for any later progress.
4. Seed campaign dates are fixed (ends 2027-01-15).
5. `types/commerce.ts` lacks `logoUrl` / `heroImageUrl` (exist in schema).
6. `CLAUDE.md` has stray `[cite: 1]` markers (harmless).

## Next steps (in order)

1. **User, in `C:\Projects\apnaezeestore`:** `npm install`; `npm test` (runs all `src/lib/*.test.ts`); `npm run lint`; `npm run build`; `npx prisma validate`; `npx prisma generate`. Paste any errors to the next Claude session. Do not commit until all pass.
2. Pricing is wired through cart, drawer and orders (see Done). Remaining pricing work: decide the fate of `dealPricing.ts`; migrate formatting to INR with the paise migration; show deal/bundle/reward lines in `OrderTrackerSection` and `OrdersManager` (the Order fields exist, the UI does not read them yet).
3. Storefront UI (`components/storefront/`, `'use client'`): Shop by Brand, deal prices + honest urgency chips, bundle cards, reward-tier progress bar in `BagCheckoutDrawer`, Brand Seller Onboarding form writing to `brandApplications`. Inspect big files by line range only.
4. Studio (`components/admin/`): Brands approval queue (`reviewApplication`, `brands:manage`) and Campaigns tab (`campaigns:manage`), audit-logged via `logAudit` in `App.tsx`.
5. (Needs Postgres URL) `npx prisma migrate dev --name init`, then `npm run db:seed`.
6. Scaffold Next.js App Router around `src/`; Auth.js + bcrypt + server permission guard; server pricing + Razorpay webhook; customer accounts; visual identity + mobile pass.

## Notes / gotchas

- Money in new code is integer paise; stock via `StockMovement` ledger eventually.
- `.env.example` still has AI Studio `GEMINI_API_KEY` / `APP_URL`; `README.md` is AI Studio boilerplate; `package.json` name is `react-example`.
- Large files (`StoreStudio.tsx`, `BagCheckoutDrawer.tsx`, `App.tsx`, `data/seed.ts`): inspect by line range only.
- The user alternates Claude accounts because of usage limits. Assume files may have changed.
- Claude sessions without a linked-computer shell cannot run `npm`/`tsc`/`vite` on the project. If so, say so; do not claim lint/build results.
- A status write can fail silently if the desktop app disconnects: re-read this file at the start of each session.

## Change log (newest first)

- 2026-12-03 night: Claude (Filesystem + CodeGraph, no shell) took over. Found pricing integration further along than recorded (Order type, pricing.ts, orders.ts, dealPricing.test.ts already done). Wired `commerce` into `App.tsx` and `BagCheckoutDrawer.tsx`, fixed a wrong test expectation, flagged `dealPricing.ts` as unwired, added `test`/`db:validate` scripts. Nothing run, nothing committed.

- 2026-12-03 evening: found the previous status update had NOT saved; restored it (this file). Still no shell on the project machine.
- 2026-12-03 (earlier): wired commerce layer into types, permissions, seed data, storage; added `commerceSeed.ts`, `commerceSeed.test.ts`, `toMinor/fromMinor`. Sandbox 16/16 tests + strict tsc on copies; project lint/build NOT run.
- 2026-12-03: audit by Step 1 author; documented the unrecorded commerce layer; added hand-off protocol.
- 2026-12-02 (late): `package.json` Prisma/bcryptjs deps, seed hook, `db:*` scripts; first status file.
- 2026-12-02: Step 1 foundation files created.
