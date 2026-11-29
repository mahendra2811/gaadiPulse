# Start here

Authenticated account data is online-only. Development preview uses temporary data; it does not prove live backend or device behavior. Read the [product brief](GAADIPULSE_COMPREHENSIVE_PRODUCT_BRIEF.md), [decisions](DECISIONS.md), and [latest handoff](STAGE_7_HANDOFF.md) before changing behavior.

## Local development

Use the committed lockfile with Node and npm. Native Android work also needs Java and the Android SDK.

```sh
npm ci
cp .env.example .env
npm start
npx expo run:android
```

Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env`. Keep service-role, provider, signing, and worker secrets out of the bundle. Configure the Auth redirect `gaadipulse://auth/callback` for real sign-in. See [external setup](EXTERNAL_SETUP_AND_RELEASE.md).

## Data and validation

`supabase/migrations/` is authoritative. Review a target project's history and apply only missing migrations in order. Use `supabase start` and `supabase db reset` only on a disposable local database; never reset a hosted project. The [architecture](ARCHITECTURE.md) describes online-only request behavior.

```sh
npm run format:check
npm run typecheck
npm run lint
npm run i18n:check:required
npm test
npx expo-doctor
npx expo config --type public
```

The [QA matrix](QA_TEST_MATRIX.md) records device, backend, and release checks. A successful JS export is not an installable or signed Android build. For build and Play steps, use the [release process](RELEASE_PROCESS.md) and [Android commands](ANDROID_RELEASE_COMMANDS.md).

## Troubleshooting

- Google sign-in: verify package ID, signing fingerprints, provider settings, redirect, and the installed build.
- Missing Pilot data: verify confirmed email, membership resolution, and server permissions. Hidden UI alone is not authorization.
- Incorrect mileage: inspect full-to-full fills, missing readings, counter resets, and fuel units.
- Failed saves: keep form values and use the explicit retry path; authenticated writes are not queued offline.
