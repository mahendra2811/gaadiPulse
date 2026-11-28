# Insights and Reports Redesign — Architecture Proposal

Date: 2026-11-28  
Status: Awaiting architecture/security sign-off before implementation.

## Audit summary

- `src/features/reports/Insights.tsx` loads complete fuel and expense record collections with `listRecords`, computes all buckets on-device, and renders simple SVG bars with inline detail rows. It supports one active vehicle and four periods.
- `src/features/reports/screens.tsx` loads all authorized record kinds for the current vehicle and repeats those full downloads on export. It exports JSON/CSV/PDF and rechecks current permissions before writing the file.
- `src/features/reports/reportData.ts` already handles vehicle-local date ranges, currency-separated totals, EMI accounting, meter intervals and valid full-to-full fuel efficiency. Reuse these definitions; do not replace valid intervals with fuel-purchase ratios.
- `react-native-svg` is already installed and used by Insights. No chart library is installed. Use the existing SVG dependency for line/area/bar/donut chart primitives; do not add a chart dependency until the custom accessible charts prove insufficient.
- The garage query already lists every accessible vehicle; vehicle roles and permissions are scoped per vehicle. Fuel/expense records and meter readings have distinct permissions; Pilot history can be date-limited by RLS. No supported server-side global multi-vehicle analytics endpoint currently exists.
- Fuel units include L/KG/KWH and stored records may use different currencies. Never add unlike units or currencies into one total. Category/energy/amount/date are present in payloads. Some proposed metrics (fuel prices, usage/meter intervals) require enough valid timestamps, units and readings; maintenance/doc insight coverage depends on active module data and permissions.

## Proposed architecture

1. Keep the overview page focused: heading/vehicle and date controls, four or fewer headline cards, one or two short chart previews, a few rule-based insights, and links to detailed sections.
2. Add typed Insights routes for Fuel & Charging, Expenses, Mileage & Efficiency, Vehicle Usage, Comparison, Maintenance, and Reports. Render each section only when relevant vehicle permissions allow it. Unsupported metrics show a localized insufficient-data state or are omitted.
3. Store filter state in typed route/search params (vehicle IDs, date mode/start/end, grouping, category/fuel filters). Section/detail routes preserve those params and the back route restores them. Apply filters only on Apply; Clear removes optional filters; Reset restores defaults.
4. Reuse `react-native-svg` for accessible compact previews and full-screen interactive SVG charts. Support touch-selected points with exact formatted tooltips and tables; use horizontal scrolling for dense dates. Do not promise pinch/landscape until native testing demonstrates reliable behavior.
5. Replace whole-history reads during Insights viewing with a bounded `SECURITY INVOKER` aggregation RPC, returning bucket/category/price/count aggregates and only records visible under existing table RLS. Use separate, explicitly permission-gated results for fuel, expenses and meters. A separate mileage interval query must preserve the existing tested full-to-full rules; do not approximate it from purchases. If a correct bounded mileage response cannot be proven in the first migration, show the current verified local calculation only for a deliberately bounded recent period and label the unavailable broader metric.
6. Keep detailed record tables paginated with existing history APIs. Keep explicit full exports available, but generate from authorized pages at user request, recheck permissions, and clearly indicate when the export is still preparing. Do not load detail rows simply to show dashboard totals.
7. Use TanStack Query keys `[userId, vehicleId, "insights", filters, permissions]`; do not persist analytics results. Use short freshness, caller AbortSignal, request deduplication and cancellation when applied filters/vehicle change. Successful writes invalidate affected scoped insight queries. Existing revocation cleanup removes vehicle-scoped cache entries.
8. Multi-vehicle comparison runs independent scoped queries for only selected accessible vehicles, then compares only semantically compatible units, currencies and vehicle meter modes. Record creator filter appears only when backend authorization exposes the necessary creator data to this caller.
9. Add en/hi translation keys, trend arithmetic tests (including zero baselines), bucket/timezone tests, unit separation tests, mileage correctness tests and PGlite migration/RLS tests.

## Server API security contract

- Add an additive migration only after approval. No hosted deployment is included.
- Any aggregate RPC that reads financial/meter rows must be `SECURITY INVOKER`, fixed `search_path`, and use the existing row-level policies as the actual authorization boundary. It must require an explicit vehicle ID and bounded inclusive date range/bucket enum; reject unsupported grouping and excessive date spans.
- It must not be `SECURITY DEFINER`, accept an account ID, expose rows/notes/registration/creator identity, bypass Pilot history visibility, or infer reports permission from UI-only checks.
- Application calls the RPC only after `reports.read` and the specific source permission resolve; error/permission state must never display a computed zero.
- Cache keys separate user, vehicle, requested range/grouping, source permissions and filters. Revocation removes the affected vehicle's query cache; logout clears all.

## Architecture alternatives

### A. Reuse current full record downloads and polish charts

- Pros: fastest UI-only path; no migration.
- Cons: known unbounded download and repeated export read; explicitly fails the large-ledger and server-aggregation requirements. Rejected for the overview.

### B. Add bounded RLS-invoker aggregate RPC; retain existing report/export and calculation modules

- Pros: matches current Supabase architecture, avoids third-party dependency, returns small chart datasets, and can test migration/RLS in PGlite.
- Cons: requires careful SQL parity with event timezone, per-record permissions and existing fuel-interval algorithm; migration needs review and hosted deployment by operator.
- Recommendation: use for spend/count/category/time series and adopt for mileage only if parity tests prove correctness.

### C. Add a third-party native chart package and/or analytics provider

- Pros: more chart types and gestures out of the box.
- Cons: added bundle/native compatibility/accessibility costs; existing SVG is already available; analytics provider is unnecessary for first-party user analytics.
- Recommendation: defer; revisit only if native tests show the reusable SVG primitives cannot meet accessibility/performance needs.

## Proposed non-functional targets (confirm during approval)

- Overview data response: no more than 100 time buckets per series, 20 categories, and 20 insight items; no whole-ledger transfer to render the overview.
- UI: overview controls remain usable at 320dp/360dp, 200% font scale, English/Hindi and both themes; chart touch targets at least 56dp and accessible textual equivalent.
- Performance: no numeric p95 target is defined in project docs yet. Measure device/network baseline before setting release SLA. SQL should use bounded ranges and existing indexes; staging `EXPLAIN ANALYZE` remains required.

## Sign-off requested

Approve **Option B** with an additive local migration and custom accessible SVG charts, retaining current verified full-to-full logic and limiting the overview to progressive disclosure. Approval authorizes local implementation and test additions only; hosted migration/function deployment, EAS builds and Play release remain excluded.
