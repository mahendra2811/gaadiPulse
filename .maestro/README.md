# Maestro mobile flows

Flows in this directory target a development/preview APK. They are not run by
the source-only GitHub Actions job because that job has no Android emulator,
EAS credentials or disposable Supabase environment. Set up a deterministic
staging account and vehicle before enabling authenticated flows; never use
production data in UI automation.

Run with Maestro CLI and an installed development build:

```sh
maestro test .maestro/first-run.yaml
```

The first-run flow relies only on bundled onboarding and stops before account
creation. Authentication and record-writing flows require operator-managed
staging credentials and should use unique test vehicles/records with cleanup.
