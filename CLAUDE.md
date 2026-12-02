# ApnaEzeeStore Rules
- Inspect only exact files and line ranges needed; avoid reading full large files (`StoreStudio.tsx`, `BagCheckoutDrawer.tsx`, `App.tsx`, `seed.ts`) unless needed[cite: 1].
- Never read `node_modules/`, `dist/`, lockfiles, or binary assets[cite: 1].
- Keep `types/`, `lib/`, `data/`, `components/storefront/`, and `components/admin/` Next.js App Router friendly (`'use client';` where interactive, SSR-safe storage)[cite: 1].
- Make surgical edits and keep replies brief with changed file names.