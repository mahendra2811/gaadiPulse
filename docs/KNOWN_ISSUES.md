# Known issues and release blockers

Updated 2026-11-28. This is a source/release checklist, not a live incident feed.

- Migrations `202611280005` through `202611280013` are now applied to linked
  Supabase and the history matches local files. A hosted smoke check verified
  Owner aggregation, zero outsider rows, and anon execute denial. The full
  Owner/Pilot/revocation RLS matrix and representative production query plans
  still need verification. See `STAGE_6_HANDOFF.md`.
- Raw Postgres migration connectivity is IPv6-only and `pg_dump`/Docker is not
  available in every workspace. The linked SQL query path was used for this
  migration chain; future schema releases need a recoverable backup and the
  normal reviewed deployment path.
- Edge Function checks and native device flows still require a configured
  environment.
- Device tests for Google/OTP authentication, notification permission denial,
  deep links, Hindi large-font rendering, low-end performance and signed Play
  upgrade behavior remain required.
- Other Hindi-adjacent and international catalogs remain partial and fall back
  to English. Only English and Hindi are currently complete.
- Public feature roadmap, Google Play keywords/Data Safety answers and store
  listing assets require operator review and publication.

When an item is fixed, update this list and add a dated entry in
`docs/CHANGELOG.md`; remove only after verification in the target environment.
