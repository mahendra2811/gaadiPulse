# Android release process

## Environments

- **Development:** use a separate Supabase project and EAS `development`
  channel/profile for debug builds. Keep local `.env` out of Git.
- **Preview/staging:** use a separate Supabase project where practical and the
  EAS `preview` channel/profile for internal APK installation. Never point UI
  automation at production data.
- **Production:** use the EAS `production` environment/profile and production
  Supabase endpoint. Only public Supabase URL/publishable key and OAuth redirect
  may enter the app bundle. Service-role, OAuth client, signing and job secrets
  stay in server/EAS secret storage.

Existing `eas.json` already defines development, preview, production, and
production-apk profiles plus internal draft Play submission. Do not replace the
remote `appVersionSource` or automatic production version-code increment
without reconciling with Play Console.

## Pull request gate

`.github/workflows/ci.yml` runs format, lint, TypeScript, English/Hindi locale
validation, all Vitest/PGlite tests and public Expo config validation. Configure
GitHub branch protection to require `CI / Static checks and tests` before
merging. CI config in source does not enable repository rules.

## Build, test and staged release

1. Follow `ANDROID_RELEASE_COMMANDS.md` to update app/package-lock version and
   verify the EAS remote version code.
2. Run CI checks locally and the manual/security/device items in
   `QA_TEST_MATRIX.md` against the exact candidate.
3. Build a preview APK with `npx eas-cli@latest build --platform android
--profile preview`; install it and run the `.maestro` smoke suite where the
   operator has a device/emulator and Maestro installed.
4. Build the production AAB only after the release owner reviews the diff,
   migrations, privacy/Data Safety answers, signing identity, backend setup and
   test evidence. Submit first to Play internal testing, then closed testing;
   collect device/crash feedback before requesting broader rollout.
5. Use the existing EAS Submit draft/internal profile only after credentials
   and app linkage are verified. The EAS Submit command creates a submission;
   Play Console review and rollout remain explicit operator actions.
6. Record version, Android version code, commit, EAS build URL, migration
   versions, test run, Play track and release notes in the release record.

## Approval and rollback

A release owner approves production submission and rollout in Play Console.
For a bad store release, halt staged rollout and promote the last known-good
artifact where Play permits. For compatible JavaScript changes, publish a
reviewed rollback update on the same EAS channel/runtime; native changes need a
new binary. Keep an incident owner, user-impact summary and backend compatibility
check. Never run an automated production submit merely because CI passed.

The workflow does not contain production credentials, run cloud builds, submit
or publish a release.
