# Known issues and release blockers

Updated 2026-11-29. This is a source/release checklist, not a live incident feed.

- Insights migrations `202611280005` through `202611280014` are applied to linked
  Supabase. The hosted Owner/Pilot/revoked/outside matrix and scoped-RPC grants
  were checked transactionally; the temporary revocation rolled back. A 200k
  synthetic planner test is not a substitute for production-scale performance
  measurements. See `archieve/STAGE_6_HANDOFF.md`.
- Raw Postgres migration connectivity is IPv6-only and `pg_dump`/Docker is not
  available in every workspace. The linked SQL query path was used for this
  migration chain; future schema releases need a recoverable backup and the
  normal reviewed deployment path.
- Edge Function checks and native device flows still require a configured
  environment.
- The native Pixel 10 emulator build launched to Sign in without a fatal JS error.
  Authenticated Insights route interactions, Hindi large-font rendering, TalkBack,
  low-end-device performance and signed Play upgrade behavior remain unverified.
- Other Hindi-adjacent and international catalogs remain partial and fall back
  to English. Only English and Hindi are currently complete.
- Public feature roadmap, Google Play keywords/Data Safety answers and store
  listing assets require operator review and publication.

When an item is fixed, update this list and add a dated entry in
`docs/CHANGELOG.md`; remove only after verification in the target environment.
