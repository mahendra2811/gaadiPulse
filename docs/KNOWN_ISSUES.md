# Known issues and release blockers

Updated 2026-11-28. This is a source/release checklist, not a live incident feed.

- Hosted Supabase migration history and current Owner/Pilot RLS behavior must be
  reconciled and verified before release. See `EXTERNAL_SETUP_AND_RELEASE.md`.
- Local Supabase CLI/Deno/Android emulator are not available in every workspace;
  migration deployment, Edge Function checks and native device flows require a
  configured environment.
- Device tests for Google/OTP authentication, notification permission denial,
  deep links, Hindi large-font rendering, low-end performance and signed Play
  upgrade behavior remain required.
- Other Hindi-adjacent and international catalogs remain partial and fall back
  to English. Only English and Hindi are currently complete.
- Public feature roadmap, Google Play keywords/Data Safety answers and store
  listing assets require operator review and publication.

When an item is fixed, update this list and add a dated entry in
`docs/CHANGELOG.md`; remove only after verification in the target environment.
