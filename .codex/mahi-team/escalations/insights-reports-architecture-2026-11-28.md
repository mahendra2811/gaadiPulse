# Architecture sign-off: Insights and Reports redesign

The current Insights route downloads complete fuel/expense histories, and Reports also reads full histories. A polished UI-only redesign would preserve the known large-ledger performance problem. The proposed design adds a bounded `SECURITY INVOKER` Supabase aggregate RPC under existing RLS, uses existing `react-native-svg`, and keeps dashboard disclosure progressive. It adds no third-party chart dependency and no hosted changes.

Please approve Option B in `.codex/mahi-team/architecture/insights-reports-redesign-2026-11-28.md` to authorize local migration/source/tests. If you prefer no schema change, select Option A and accept that the dashboard cannot reliably meet the thousands-of-records performance requirement. Option C adds a third-party chart library and is not recommended unless custom SVG fails native accessibility/performance review.
