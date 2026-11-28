# QA and release verification

This is the release checklist and the evidence log for automated tests currently
in source. A green unit/migration suite is not proof of hosted or device
behavior.

## Automated baseline

Run from the repository root, using Node 24 and `npm ci`:

```sh
npm run format:check
npm run lint
npm run typecheck
npm run i18n:check:required
npm test -- --maxWorkers=1
npx expo config --type public
```

The GitHub Actions workflow in `.github/workflows/ci.yml` runs these checks on
pull requests and pushes to `Main`/`main`. The current locally observed suite
has 34 passing files and 120 passing tests, including TypeScript-in-PGlite
migration-chain checks and the Owner/Pilot SQL policy fixtures. CI has not yet
run in GitHub. Add required branch protection on the repository to block merges when
`CI / Static checks and tests` fails; the local checkout cannot configure
GitHub rules.

## Test coverage map

- Business logic: money/currency, fuel intervals, report totals and exports,
  reminder recurrence/timezones, permissions, access history, settings and
  locale rules have Vitest tests.
- SQL behavior: full chronological migration chain, vehicle access policies,
  duplicate operation constraints, record deletion and report/query functions
  are exercised in PGlite. PGlite does not emulate Supabase Auth, API gateway,
  Edge runtime, Storage or hosted RLS configuration.
- Component/E2E: no React Native Testing Library or Maestro dependencies were
  installed during this pass. `.maestro/first-run.yaml` is a starter native
  smoke flow; it is **not run** and needs an installed app, Maestro CLI and a
  UI-label-compatible development build.
- High-value user paths without automated integration coverage: auth refresh /
  expiry against Supabase, push permission denial and notification deep links,
  interrupted server writes, poor network/process death, upgrade from the
  currently installed Play build, signed document/report access, Android Hindi
  rendering and low-end device resource use.

## Manual and release checklist

- [ ] Test verified email OTP, Google PKCE, expired access token, refresh,
      logout and account switch on a disposable staging account.
- [ ] Test two Owners, multiple Pilots and an outsider with direct RLS/API
      requests; exercise each per-vehicle permission combination and revocation.
- [ ] Test fuel inputs, full-to-full and partial fills, inconsistent/reset /
      decreasing/duplicate meter values, late observations, expenses, EMI and
      maintenance linkage. Do not infer mileage without valid anchors.
- [ ] Test recurring/date/meter reminders across vehicle timezones and DST;
      test quiet hours, permission denial, invalid push tokens and deep-link access.
- [ ] Test duplicate create retries and an interrupted response using the same
      operation ID; verify exactly one committed record and truthful UI recovery.
- [ ] Test connection loss, slow network, reconnect, foreground refresh and
      repeated taps. Online-only writes must never be reported as successful until
      confirmed by the server.
- [ ] Apply upgrades from a disposable copy of the previous schema and from an
      anonymized pre-release backup; verify migration order and recovery. Never reset
      the live database.
- [ ] Test 320dp/360dp Android, Hindi and English, 200% font size, TalkBack,
      keyboard, reduced motion, Back navigation and notification permission denial.
- [ ] Install signed internal/closed-track AAB on supported low-end Android
      devices. Inspect cold start, splash dismissal, CPU/memory/battery, ANRs,
      notifications and upgrade behavior.
- [ ] Review Play Data Safety and privacy declarations against actual app,
      backend, telemetry and SDK behavior. Confirm keywords and listing claims match
      features available in the submitted build.
- [ ] Verify EAS environment isolation, secret access, version/build-number
      increments, signing credentials, staged internal/closed testing, approval,
      rollback instructions and store release notes.

## Current external boundary

GitHub branch protection and CI execution, EAS credential configuration, Play
Console submission/tracks/Data Safety, low-end physical-device testing,
production load testing, Supabase usage alerts, backup/restore drills and live
RLS verification remain operator-owned release gates.
