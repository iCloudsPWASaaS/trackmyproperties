# TrackMyProperties (clone-style MVP)

Next.js app inspired by trackmyproperties.co.uk: landing page + auth + portfolio dashboard (properties, compliance, mortgages, performance, planner, map, files/backup).

## Setup

1. Copy env and adjust if needed:
   - `.env.local` is prefilled with the provided DB/S3 values.
2. Install deps:
   ```bash
   npm install
   ```
3. Initialize DB schema/tables (uses `DB_SCHEMA`, default `trackmyproperties`):
   ```bash
   npm run db:init
   ```
4. Run dev server:
   ```bash
   npm run dev
   ```

## Notes
- Auth: email/password with httpOnly JWT cookie.
- Data: stored per-user in Postgres `portfolios.data` JSONB (schema from `DB_SCHEMA`).
- Files: S3 configured via env; local fallback to `STORAGE_DIR`.
- Demo mode: `/app?demo=10` (or 1/100) works without account.
- Subscription/billing UI is included as plan copy; Stripe integration can be added with keys.

## Scripts
- `npm run dev` - start app
- `npm run build` - production build
- `npm run db:init` - create schema/tables
