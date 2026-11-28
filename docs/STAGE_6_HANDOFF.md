# Stage 6 — Insights and Reports redesign

Date: 2026-11-28

## Implemented

- Replaced the Insights full-history client download with a bounded aggregate RPC. It is `SECURITY INVOKER`, user/vehicle scoped by TanStack Query, and still relies on existing `reports.read`, record permissions and RLS.
- Added vehicle-local date presets from Today through All time plus a custom date range. Incomplete week/month/quarter/year comparisons use the matching elapsed portion of the prior calendar period; zero baselines do not produce NaN or Infinity.
- Redesigned the main screen with overview totals, currency-separated financials, fuel quantities kept separate by L/KG/KWH, compact trend previews, a small rule-based spending observation and section navigation.
- Added full-screen, touch-selectable spending and expense-category chart routes with period controls, per-currency selection, exact minor-unit totals, prior-period comparison and aggregate detail rows.
- Added fuel/charging purchase detail with entry count, quantity by compatible unit and weighted recorded purchase cost per unit. No consumption or mileage is inferred from purchases.
- Changed report construction to run only after the user selects an export. Fuel, expense and other authorized records are reloaded for that export, meter history is paginated, and access is rechecked before saving/sharing.
- Added migration `202611280013_insights_aggregates.sql` with timestamp snapshot columns/triggers, vehicle/date/currency indexes and the bounded aggregate function. Migrations `202611280005`–`202611280013` were applied to the linked Supabase project after a protected snapshot; archived immutable records are left untouched.
- Added English/Hindi strings and date/comparison/migration tests. No new dependency was added; chart rendering uses the already installed `react-native-svg`.
- Fixed full-screen detail routes so disabled queries (All time comparison, inaccessible permissions or unsupported routes) do not hold the screen on an endless loading skeleton.
- Fixed migration 013's archived-row backfill error by updating active records only; archived records remain immutable and outside analytics.

## Validation evidence

| Command                                        | Result                                                                                                     |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `npm run typecheck`                            | PASS                                                                                                       |
| `npm run lint`                                 | PASS, zero warnings                                                                                        |
| `npm run i18n:check:required`                  | PASS; English and Hindi complete, other registered locales remain partial with existing English fallback   |
| `npm test -- --maxWorkers=1`                   | PASS; 35 files, 126 tests                                                                                  |
| `npm run format:check`                         | PASS                                                                                                       |
| `npx expo config --type public`                | PASS                                                                                                       |
| `npx expo export --platform web`               | PASS                                                                                                       |
| `npx expo export --platform android`           | PASS; Hermes JS bundle exported (7.2 MB)                                                                   |
| Linked migration history                       | PASS; all local migrations through `202611280013` match hosted history                                     |
| `npx supabase db push --dry-run --include-all` | PASS; remote is up to date                                                                                 |
| Hosted aggregate smoke checks                  | PASS; RPC/indexes present, active rows timestamped, Owner gets aggregates, outsider gets zero, anon denied |
| Hosted `EXPLAIN ANALYZE`                       | PASS; expense time-range query used the new index (2.56 ms on 22 rows; too small for scale claims)         |

The migration suite uses PGlite and includes archived immutable rows. Hosted smoke checks exercised one Owner and an outsider through the RPC; this is not the full Owner/Pilot/revocation RLS matrix. The live dataset is small (30 fuel and 22 expense rows at backup time), so the index scan and 2.56 ms execution cannot establish large-ledger performance. PostgREST schema reload was requested after deployment. A native APK/EAS build and on-device screen-reader, Hindi overflow, low-end Android and interaction checks were not run.

## Files

- `src/features/reports/Insights.tsx` — overview, filters, summary cards, chart previews and navigation.
- `src/features/reports/InsightFilters.tsx` — compact date controls, presets and custom range dialog.
- `src/features/reports/InsightDetail.tsx` — full-screen chart/detail presentation; unsupported section IDs are hidden.
- `src/features/reports/analytics.ts`, `analyticsApi.ts` — date/comparison math, exact amount handling and aggregate API.
- `src/features/reports/screens.tsx` — explicit on-demand report generation/export.
- `app/insights/chart/[metric].tsx`, `app/insights/section/[section].tsx` — detail routes.
- `src/features/records/screens.tsx` — invalidate analytics after successful fuel/expense saves.
- `supabase/migrations/202611280013_insights_aggregates.sql` — additive hosted schema and RPC migration.
- `tests/analytics.test.ts`, `tests/migrations.test.ts` — filter/comparison and SQL checks.
- `src/lib/i18n/locales/en.json`, `hi.json`; `docs/DECISIONS.md`.

## Still open

- Mileage/efficiency and meter-usage sections remain hidden. The aggregate RPC does not yet reproduce the app's complete full-to-full fuel interval algorithm over large history safely.
- Multi-vehicle comparisons, Owner/Pilot record-creator filters, maintenance/document insights, advanced fuel-price trends, chart-level CSV/PDF/Share, pinch-to-zoom and landscape mode are not implemented.
- Reports currently export one selected vehicle and offer week/month/year/all-time periods; custom ranges and multi-vehicle report configuration remain open. The export screen no longer downloads full history just to show a preview.
- Hosted Owner/Pilot/revocation RLS matrix, production query plans and representative large-ledger performance remain unverified. The migration history and aggregate smoke checks passed.
- A permission-restricted JSON backup of affected public tables is stored outside the repository at `/tmp/gaadipulse-supabase-backup.fAfagj`; it contains financial data and should remain local/secured or move to the operator's encrypted backup store.
- No baseline bundle-size or low-end-device profiling was collected; the Android JS export is 7.2 MB, which is an output size, not a measured improvement.

## External/operator steps

1. Verify hosted aggregate behavior with Owner, Pilot, revoked-member and outsider accounts, then measure plans and response time on representative production-like data.
2. Build/install an Android development or preview build and exercise date selection, charts, screen reader labels and Hindi layouts on small and low-end devices.
