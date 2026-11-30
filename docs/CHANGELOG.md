# GaadiPulse changelog

## Unreleased

- Improved ASO support: app shares use a tagged Google Play install-referrer link, the direct review link has a valid query string, and in-app review requests wait for ten successful record saves, fourteen days of use, and the existing ninety-day cooldown before requesting again from Home.
- Added a Google Play listing copy draft with title/description candidates, search-intent groups, screenshot caption guidance and social-only hashtags. No Play Console metadata was changed.

- Moved the Home greeting sun beside the user name and added a notification bell with the shared live unread count.

- Redesigned Reports as a two-action builder: readable PDF summary and exact financial CSV ledger, with permission-scoped preview, English/Hindi labels, and no raw customer export payloads.

- Completed the remaining Insights sections: multi-vehicle comparison, Owner-only record creator filters, maintenance expense and document expiry summaries, and compatible-unit fuel price trends.
- Added chart CSV export through native sharing, pinch zoom with accessible zoom controls, and landscape orientation for expanded analytics routes.
- Added additive migration `202611280014_extended_insights.sql` with scoped aggregate/document/creator RPCs and matching indexes. Applied to the linked Supabase project; hosted Owner, Pilot, revoked Pilot and outsider checks passed with rollback.
- Added a fixed Android version code (37) for the app version so local/native upgrades can target the next build sequence.

- Fixed Insights detail screens hanging on All time, unsupported metrics, and
  unavailable permissions because disabled TanStack Query requests were treated
  as active loading work.
- Added a skippable first-run introduction with per-vehicle Owner/Pilot guidance,
  inline first-vehicle setup progress and personalized empty-dashboard tips.
- Added vehicle-time-zone weekly/monthly Owner summaries backed by bounded
  server history aggregates and a separate ten-row recent expense feed.
- Added opt-in anonymous first-party analytics, strict event validation,
  aggregate operator views, and an additive 90-day retention path.
- Completed the Hindi catalog and added required English/Hindi locale coverage
  validation. Other unfinished locale catalogs retain English fallback.

## 1.0.8 — 2026-11-28

- Added a safe, use-based in-app review request policy and permanent Rate,
  Share and Send Feedback actions in Settings.
- Added optional Play Store updates, compatible Expo OTA update checking, and
  version-scoped What's New notes.
- Added a remotely configurable critical minimum-version policy and public
  feature flags. Critical updates remain inactive until an operator configures
  the Supabase policy after release validation.

## Release note maintenance

Add a version entry before each significant release. Update the version-specific
copy in `src/features/release/WhatsNewPrompt.tsx` and `src/lib/i18n/locales/en.json`
when release changes need different user-facing notes. OTA updates must keep the
same `runtimeVersion`; native changes require a new compatible binary.
