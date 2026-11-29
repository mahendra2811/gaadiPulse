# GaadiPulse product brief

**Every Vehicle. Every Detail.** GaadiPulse is an Android-first vehicle logbook for owners and authorized pilots. It records entered vehicle, fuel/charging, expense and meter information, then shows histories, Insights and customer reports. It does not automatically verify a vehicle's real-world activity.

## Current source scope

- Garage supports vehicle categories, bundled subtype illustrations, identification, fuel configuration and KM/HOURS meter modes.
- Fuel and expense records use exact currency minor units. Entries may omit a meter reading; recorded observations preserve their actual timestamp. Efficiency requires valid measured intervals.
- Owners manage per-vehicle Pilot access. Verified identity and server authorization control grants, private financial visibility and guarded writes.
- Reminders, notification inbox, documents metadata, Insights, and CSV/PDF customer reports are implemented in source. Reports separate currencies and omit internal payloads.
- Authenticated account data is online-only. A failed or uncertain save keeps the open form for an explicit retry; no automatic offline upload occurs. Debug preview is temporary and separate from real accounts.
- English and Hindi are the required complete UI catalogs. Other selectable language catalogs currently fall back to English.

## Boundaries

No GPS tracking, user photo/file upload, advertising SDK, or paid plan is part of the current app. The bundled vehicle art represents a subtype, not a verified make/model photograph. Reports describe recorded data, not official vehicle documents or audited accounts.

Source implementation is not proof of a published or fully verified Play build. Check [known issues](KNOWN_ISSUES.md), [QA gates](QA_TEST_MATRIX.md), and the [latest handoff](STAGE_7_HANDOFF.md) before making availability claims. Live provider setup, device acceptance, privacy review and Play rollout remain operator work.

## Rules for future changes

Preserve server data, additive migration history, per-vehicle permissions, financial precision and truthful loading/error states. Follow [project reference](../PROJECT_REFERENCE.md), [current architecture](ARCHITECTURE.md), [security](SECURITY_AND_RLS.md), [decisions](DECISIONS.md) and [release process](RELEASE_PROCESS.md). The former long brief is [archived](archieve/GAADIPULSE_COMPREHENSIVE_PRODUCT_BRIEF.md) for history.
