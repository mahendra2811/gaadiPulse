# Current architecture

GaadiPulse is an Expo Router app backed by Supabase Auth and PostgreSQL. The app is online-only for authenticated account data. The [project reference](../PROJECT_REFERENCE.md) defines product and security rules; [decisions](DECISIONS.md) records later corrections.

## Code ownership

- `app/` contains route entrypoints and layouts. `src/features/` owns domain services, forms, screens, and hooks.
- `src/components/ui/` and `src/components/navigation/` hold reusable UI and navigation. `src/lib/` holds shared auth, query, environment, localization, and network utilities.
- `supabase/migrations/` is the authoritative chronological schema. RLS and guarded RPCs enforce access; Edge Functions hold server-only credentials. `supabase/reference/` is planning material.
- TanStack Query holds server state with account, vehicle, and filter in its keys. Zustand holds local UI selection only. Form values stay in memory.

## Request and save contract

1. Read authenticated, vehicle-scoped data and permissions from Supabase. A known disconnection or read error must not present old private query data as current.
2. Keep unsaved edits in the open form. Confirm discard on navigation. There is no persisted account record cache, offline draft restoration, outbox, or automatic upload.
3. Submit only on user action with an operation UUID and expected revision. SQL/RPC validates identity, access, and domain rules, then writes atomically with an operation receipt.
4. Show success and refresh queries only after confirmed server acknowledgement. On error or timeout keep form values and offer explicit retry. An uncertain outcome retries unchanged input with the same operation UUID.
5. Fail promptly when known offline; bound requests to 20 seconds. Reconnection/foreground may refresh reads, never replay writes. Logout and membership revocation clear affected private query state.
6. Debug preview is development-only, in memory, visibly labeled, and separate from real Supabase sessions.

## Privacy and reporting

Financial and progress visibility is enforced in SQL/RPC, including Pilot redaction. Money is stored in currency minor units; reports separate currencies. Customer PDF and CSV exports project only useful permitted fields and recheck access before sharing. No photo/file upload or GPS collection is part of the current app. See [security](SECURITY_AND_RLS.md), [report handoff](STAGE_7_HANDOFF.md), and [assets](ASSETS.md).

## Release boundary

Source implementation, local tests, and hosted checks are different evidence. Use the [latest handoff](STAGE_7_HANDOFF.md), [known issues](KNOWN_ISSUES.md), and [QA matrix](QA_TEST_MATRIX.md) for current verification and remaining device/operator work. Earlier plans are preserved in [archieve](archieve/README.md).
