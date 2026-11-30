# Architecture decision record

| ID      | Decision                                                   | Reason                                                                          |
| ------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------- |
| ADR-001 | Android-first Expo Router + TypeScript                     | Mobile-first launch with reusable navigation and native build capability        |
| ADR-002 | Supabase Auth/Postgres/RLS/Edge Functions                  | Fits shared-vehicle permissions without a permanently hosted custom API         |
| ADR-003 | Local SQLite and idempotent outbox                         | Offline works for rural/heavy machinery users; prevents duplicate uploads       |
| ADR-004 | `OWNER`/`PILOT` roles are per vehicle                      | One user can own a bike and pilot a truck; many members per vehicle             |
| ADR-005 | Auto assignment by verified email                          | Owner grants without invitation acceptance; protect against email impersonation |
| ADR-006 | KM/HOURS/BOTH at vehicle create/edit                       | Different machine types, adaptive forms and analytics                           |
| ADR-007 | Fuel and expenses save without reading                     | Reduce friction; explicit late observation metadata preserves correctness       |
| ADR-008 | Versioned custom Daily Progress forms                      | Each vehicle collects different trip/site information without losing history    |
| ADR-009 | Header progress line shows actual/indeterminate            | Honest loading, no fabricated 0–100%                                            |
| ADR-010 | English first; Hindi later                                 | Avoid fake untranslated copy; establish keys and selectable future locales      |
| ADR-011 | No user photo capture/upload in first implementation round | Product owner deferred; bundled brand illustration assets are included          |
| ADR-012 | Free launch, monetization omitted                          | Focus on reliability and adoption                                               |
| ADR-013 | No hamburger navigation; four floating tabs                | Avoid redundant navigation controls                                             |
| ADR-014 | Current account primary admin is not legal RC owner        | In-app control distinct from government vehicle title                           |

Any new implementation decision should be appended by Codex with date, context, alternatives and consequences. Do not silently override earlier decisions.

| ADR-015 | 2026-10-21: preserve `my docs/` and implement in repository root | The root was empty except the kit; original prompts and assets remain intact. |
| ADR-016 | Expo SDK 58 template and Expo-managed compatible native versions | Installed scaffold selected React 19.3 / RN 0.88; lockfile pins reproducible dependencies. |
| ADR-017 | PostgreSQL RPCs for foundation privileged workflows | Atomic authorization/grants need no service key or Edge Function. |
| ADR-018 | PGlite security tests in addition to required Supabase integration | Docker/Supabase CLI absent; actual PostgreSQL migration and RLS can still be tested, with hosted integration explicitly unverified. |

| ADR-028 | 2026-11-28: retain online-only private data behavior | Reconnect and foreground revalidate authorized server state; no private offline cache reads or automatic write replay. Form values may remain in memory while the user stays on the form. |
| ADR-029 | 2026-11-28: connectivity health is aggregate and in-memory | NetInfo plus recent request latency/failure signals support useful degraded-network feedback without storing URLs, request bodies, credentials or personal data. |
| ADR-030 | 2026-11-28: decorative screen banners load at low priority | Expo Image memory/disk caching and low priority keep screen data and controls usable before banners finish loading. |
| ADR-031 | 2026-11-28: favor 56dp shared touch controls and Hindi-readable line height | Improve Android touch usability while preserving system font scaling and readable Devanagari text. |
| ADR-032 | 2026-11-28: add rate limits at the audit-event write boundary | A serialized trigger backstops high-impact membership, vehicle and record mutations without exposing a client-callable limiter; deployment remains separately reviewed. Preserve the operator-managed 30-day account deletion delay. |
| ADR-019 | Stage 1 offline garage drafts; collaborative outbox in Stage 3 | Server remains authority for vehicle creation; local draft is never presented as a confirmed vehicle. |
| ADR-020 | PNG rasterizations of supplied SVG illustrations | Android-resolvable bundled assets retain editable vector sources and no runtime SVG-transformer dependency. |
| ADR-021 | Restrict privilege revocation to foundation functions | Avoid changing unrelated public-schema RPCs on a configured Supabase project; every new function has explicit execute privileges. |
| ADR-022 | User explicitly requested debug sign-in bypass | **DEV** gates a separate local development identity/repository. No Supabase session is fabricated and local test data never uploads. |
| ADR-023 | User explicitly deferred testing during remaining implementation | Stage 2/3 validation is recorded NOT RUN. Prior baseline results are not reused as evidence for changed code. |
| ADR-024 | Owner-only progress answers are redacted in SQL RPC | Direct authenticated SELECT on progress rows/form definitions is revoked; safe reads enforce row scope and remove private answers/fields. |
| ADR-025 | Financial writes use revision checks and payload-bound operation receipts | Retrying the same operation cannot silently replace a different payload or overwrite a newer revision. |
| ADR-026 | Account deletion is a request plus operator retention/anonymization job | Protected administrators must archive their vehicles; ledger attribution UUIDs remain for required operational retention, access is revoked, and a protected Edge job anonymizes/blocks the account. Operator must configure retention/legal contact before release. |
| ADR-027 | PNG artwork remains local; uploads and GPS permissions excluded | Launch uses bundled assets; Print/Sharing exports do not require broad external storage or location access. |

## Page navigation and account exit — 2026-10-21

Secondary pages use the shared PageHeader through Screen, with an accessible top Back action and localized section/title context. URLs, UUIDs and route-group names are not shown as page labels. Primary tabs remain navigation roots. Back follows actual stack history, preserving the originating tab; explicit parent fallbacks cover direct links without history. Vehicle wizard step Back changes the step before leaving the route. Successful vehicle/profile saves return to their caller when history exists.

More exposes sign-out/exit-development at the top, plus Add vehicle, permission-gated Add meter reading and Add maintenance. Vehicle details exposes vehicle-scoped meter and maintenance entry links. Maintenance launches expense entry with SERVICE as its default category; existing drafts take precedence. Confirmation uses browser confirmation on web and native Alert on Android/iOS so sign-out and draft guards have a working confirmation path on both platforms.

## Updated asset pack — 2026-10-24

Use the user's `my docs/assets/` as canonical artwork. Replace obsolete root subtype SVGs with the supplied 43-image v2 PNG/static registry pack. Adapt the supplied combined agriculture/heavy catalog to the five existing persisted categories rather than rewriting saved category IDs. Add Other in every category and retain custom/unknown subtype values with safe illustration fallback. Import scripts copy approved PNGs unchanged instead of regenerating earlier art. Testing remains deferred under the user's explicit instruction.

## Vehicle-specific fuels and compact feedback — 2026-10-24

Separate vehicle powertrain profiles from actual purchased fuels. Fixed profiles show one fuel; dual profiles offer only their configured fuels; units follow the physical fuel. Treat conventional hybrids as engine-fuel-only and use a separate plug-in hybrid option for external charging. Preserve historical fuel types during vehicle configuration changes; enforce new writes in an additive SQL trigger and local development repository.

Use one in-app confirmation host rather than browser confirm dialogs. Flush supported form drafts before leaving. Format timestamps for UI only; keep ISO values in persistence/exports. Compact toasts auto-dismiss three seconds after each message and retain an accessible close target.

## 2026-11-03 — Add Vehicle responsive layout

All six wizard sections share a centered 640dp maximum content width, matching the action footer. Category and subtype choices use one measured grid: two columns on phones, three at 540dp available width, and one on very narrow layouts or very large text. Images keep a square contain frame; labels have a separate minimum 44dp area and may wrap for accessibility. The final category uses the same card dimensions instead of spanning a row. Optional catalog suggestions join timezone and initial observations under Additional options. Existing entry fields, drafts, validation and save services are preserved.

## 2026-11-03 — Compact image-first wizard cards

Supersedes the 44dp caption minimum above: category and subtype cards now have an edge-to-edge square image frame and a compact caption targeting approximately 10% of total card height (24dp minimum, expanding for wrapping/large text). The whole card remains the radio touch target. Absolute-fill contained artwork prevents intrinsic PNG dimensions from influencing image height on web. Rows align at the top rather than stretching shorter cards. All six wizard sections retain their shared content width; only image choice cards need this layout.

Image bounds correction: absolute positioning alone does not override React Native Web Image's intrinsic source width/height. Explicit percentage width and height must constrain the image to its square frame; retain contain mode to show the full vehicle without cropping.

## 2026-11-03 — Shared vehicle artwork bounds

Vehicle cards reuse `SquareArtwork`, a square parent with explicit percentage image dimensions and contain mode. Garage uses measured one/two/three-column widths within 640dp and keeps identity/type/role/meter/archive details below the image. Vehicle summary and wizard review identities also follow their square thumbnail. Switcher rows retain compact square thumbnails for list usability. Record/action cards without vehicle artwork retain their domain layouts. Onboarding and empty-state art already have explicit bounded dimensions and are unchanged.

## 2026-11-03 — Compact global header vehicle selector

Authenticated page headers show the active vehicle at right, preferring trimmed nickname then registration, model and subtype. Name truncates at the end to preserve its beginning. The entire control opens the selector when multiple non-archived vehicles exist; a single vehicle has no redundant switch icon. Selection uses the existing active vehicle store and query scoping. Authentication headers omit the selector; existing page titles and form back navigation remain available.

## 2026-11-03 — Focused bike/car rollout

The latest user request temporarily narrows the larger Phase 1 scope. Implement the plan in `docs/archieve/FOCUSED_RELEASE_PLAN.md`: bikes/cars, Home, fuel/charging, ordinary expenses, odometer and histories. Preserve advanced source under one reversible `advancedTools` rollout switch instead of commenting out large implementation blocks. Block advanced route entrypoints and hide shortcuts; preserve SQL authorization, migrations, server audit, revisions/conflicts, grants and already queued work. Existing unsupported vehicle history stays readable; creation/new ledger forms are deferred. Category notice directs users to release updates rather than promising an unimplemented notification subscription. Dedicated maintenance is paused while service/repair expense categories remain available. Electric charging remains in the existing fuel ledger with KWH storage units and kWh display labels.

## 2026-11-03 — Horizontal active vehicle summary

User requested a landscape active vehicle card: bounded square bundled artwork occupies 20% of the inner row, with compact identity, available registration/make/model, role and meter unit to its right. Text wraps for long names and larger fonts. The hero card no longer offers Switch vehicle; the existing top header picker handles active selection. Shared non-hero summaries also use the horizontal arrangement, retaining explicit form vehicle selection where needed. No numeric odometer is inferred from the vehicle's meter mode.

## 2026-11-03 — Online-only account data

Latest user instruction replaces the offline-first requirements in PROJECT_REFERENCE.md, stage prompts and older handoffs. Implement ARCHITECTURE.md: remove SQLite/browser account caching, draft persistence, outbox and background replay. Open forms use memory only; confirmed SQL/RPC writes gate success feedback and list refresh. Read errors/known disconnection hide old query results. Keep secure sessions, selected vehicle preference, atomic RPCs, operation UUID receipts and revisions. Debug frontend preview is visibly labeled and ephemeral, never a production fallback. Preserve migrations/server data and leave legacy device work untouched but inaccessible. Live-backend TODOs remain explicitly OPEN while frontend work proceeds; do not claim integration or release acceptance.

# 3 November 2026 — Confirmed Play Console application identity

The user has created the GaadiPulse app entry in Google Play Console and confirmed the Android package name as `com.pooniya.gaadipulse`. The existing default in `app.config.ts` matches. Keep this application ID for release builds and Android OAuth configuration; do not override `ANDROID_PACKAGE` for this Play app. Creating the Console entry does not establish that a build has been uploaded or published.

## 2026-11-04 — User-supplied signing fingerprint, pending verification

User supplied SHA-256: `DE:12:9E:53:8B:93:4A:DA:98:B0:28:8A:CC:E0:61:FD:F9:36:03:3D:A2:30:1C:17:15:95:2D:FE:EC:45:20:3C`. Format is 32 hexadecimal bytes; association with the actual Play app signing certificate has not been independently verified. The supplied SHA-1 repeats this 32-byte value and is invalid as SHA-1; obtain the separate 20-byte SHA-1 from the certificate page.

The supplied Digital Asset Links snippet uses `com.pooniya.gaadiPulse`, conflicting with the previously confirmed `com.pooniya.gaadipulse` and Expo configuration. Preserve the confirmed lowercase application ID pending clarification; any deployed assetlinks statement must match the actual application ID exactly. No website domain was supplied, and no assetlinks deployment or Android HTTPS intent-filter configuration was performed.

## 2026-11-04 — Corrected signing details (supersedes earlier supplied values)

User corrected the Digital Asset Links statement: package `com.pooniya.gaadipulse`; SHA-256 `41:16:50:BA:D9:2A:5D:11:97:F3:0A:0B:89:1B:67:8E:30:A3:CF:C4:FA:C8:68:CA:40:A3:3E:B4:03:95:2D:2D`. User subsequently supplied SHA-1 `4F:7B:BC:37:B7:77:D2:A3:B8:2F:F2:35:9E:F3:C4:31:1D:DF:52:5B` (valid 20-byte hexadecimal format). Use these values instead of the earlier fingerprint and mixed-case package. Certificate association is user-supplied, not independently verified. No domain/deployment was supplied or performed.

```json
[
  {
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "com.pooniya.gaadipulse",
      "sha256_cert_fingerprints": [
        "41:16:50:BA:D9:2A:5D:11:97:F3:0A:0B:89:1B:67:8E:30:A3:CF:C4:FA:C8:68:CA:40:A3:3E:B4:03:95:2D:2D"
      ]
    }
  }
]
```

## 2026-11-04 — Replace initial authentication UI

User requested removal of the earlier onboarding/auth design and development entry flow. Signed-out launch and logout now target `/auth/login`; `/auth/welcome` remains a redirect for compatible links. Email/password login is the primary form with Google and optional email-code sign-in. Account creation progresses through email, password/confirmation and email verification; the existing authenticated profile write collects display name before first Home access. Established accounts retain the session/profile routing to Home. Password recovery remains on its route after verification establishes a session. Auth uses the shared palette, gradient, bundled brand art, safe areas, scrollable keyboard avoidance, accessible controls and English translation keys. Development entry buttons were removed from auth/session-error/settings UI; retained domain preview internals remain inaccessible from these entry points. No migrations, server data or credentials changed.

## 2026-11-04 — Header-only vehicle switching

User requested removal of Switch vehicle actions from the vehicle summary cards on Fuel, Expenses and other pages. Removed the action and its selection sheet from the shared `VehicleHeader` component. The global header picker remains the switching entry point. Existing explicitly bound record context is preserved; no persistence or access-control changes.

## 2026-11-04 — Owner edit and typed-name vehicle deletion

Owner Garage cards now have a separate Edit action. The edit wizard includes Delete vehicle below its content. Deletion requires the exact saved vehicle identity (nickname, registration, model, then subtype fallback), checked both client-side and in a verified-owner SQL RPC under the vehicle row lock. Unsaved identity edits cannot change the confirmation target. Use additive soft deletion (`deleted_at`) to preserve monetary records, receipts and audit history. Normal member/owner access helpers exclude deleted vehicles, removing them from garages and blocking normal record operations; unresolved/resolved email grants are revoked. An unchanged owner retry returns the same vehicle ID without a second deletion event. No permanent erase or restore UI is implied. UI explains retained history and impact on all members. This supersedes any earlier suggestion to use archive as deletion. New migration must be applied to the backend before the deletion RPC can work; no remote deployment performed in this session.

## 2026-11-04 — Single-page vehicle edit

User requested a plain single-page edit form instead of the add-vehicle wizard. Existing vehicle edits now show nickname, registration, category/subtype, make/model, energy type, meter mode and timezone together with Save/Delete at the bottom. New-vehicle creation retains its wizard. Ownership remains per-vehicle authorization, not an editable profile field. Meter values remain timestamped observations via the existing Add meter reading form, because `save_vehicle` does not update historical readings on edit; the edit page links directly to that form rather than presenting a nonfunctional kilometre input. Existing dirty-form confirmation applies when leaving for readings.

## 2026-11-04 — Edit dropdowns and subtype meter options

Single-page vehicle edit now uses accessible modal dropdown fields for category, subtype and meter mode. Since the catalog specifies recommended default modes rather than a separate capability matrix, use an explicit UI policy based on those defaults: KM subtypes offer KM; HOURS subtypes offer HOURS; BOTH subtypes offer KM/HOURS/BOTH. Category-specific Other defaults are respected. This is a product UI policy, not a claim about physical vehicle capabilities. Bike/car release restrictions on new category choices remain; retained supported dual-mode subtypes can select BOTH when those categories are available. Category/subtype changes reset an incompatible meter choice, and edit submit rejects unavailable modes. Historical readings remain intact; an existing incompatible mode requires an explicit valid selection before save. No new SQL restriction or migration; server permissions and historical mode support remain unchanged. New-vehicle wizard is unchanged.

## 2026-11-04 — Quick fuel and expense entry

User prioritizes fuel amount plus quantity; add/edit fuel submit now requires both, while the shared historical any-two arithmetic helper remains intact. Unit price is derived when blank; optional explicit receipt rate is under Additional options and retains consistency checks. Full/partial state also moves into that section without changing its stored meaning or full-to-full rules. Energy identity is compact, event timestamp stays visible after core fields, and missing readings remain allowed. Expense category uses a dropdown. Additional options has a compact header on these forms, and the record-form Connection shortcut is removed; online errors/retry and acknowledged server writes remain intact. No offline queue or fallback introduced.

## 2026-11-04 — No standalone Connection page

User approved removal of the former Sync/Connection screen for the online-only app. Remove all navigation entries; `/settings/sync` redirects to `/settings` for old links. Per-screen offline/error/retry handling remains. This supersedes earlier documentation describing a standalone Connection destination.

## 2026-11-04 — Shared compact fuel history

Fuel history uses one shared card with thin row separators. Each tappable row shows amount with purchased quantity in parentheses (L, kg or kWh), with a smaller timestamp and a partial fill/charge label only when applicable. Omit redundant fuel identity and full-fill labels from this list. Use theme primary color for amount and partial state; preserve stored values, detail navigation, archived status and existing data permissions. Missing historical quantity is omitted rather than inferred.

## 2026-11-04 — Fuel detail popup and owner-only ledger deletion

Fuel row chevrons indicate the existing full-row detail action; use a shared Sheet popup reusing RecordDetail, with icon-labeled Edit/Delete actions. Existing direct detail URLs remain supported and Edit opens the existing form. Fuel/expense histories omit archived filters and recovery actions. Delete retains ARCHIVED storage and audit history; a new SQL trigger requires verified vehicle ownership on fuel/expense deletion and rejects updates/restoration of deleted ledger rows. Apply migration 202611040008 to enforce the new rule on the connected backend. No remote deployment performed.

## 2026-11-04 — Application-wide centered popups

Latest user instruction replaces bottom-opening sheets with centered, content-height dialogs. `Popup.tsx` is the only app-managed React Native Modal: shared Sheets, fuel details, dropdowns, vehicle switching, More, confirmations, saved-record feedback, release notices and the iOS date-picker wrapper reuse it. Outside taps, the 44dp close icon, Android Back and accessibility Escape dismiss through each caller's existing close handler. Confirmations dismiss as cancel and never run their action on outside taps. Keep explicit confirm/save actions and existing navigation intact. Long content scrolls within safe-area/keyboard-aware bounds; no bottom-slide animation. Native Android system date/time pickers retain the platform dialog.

Use a subtle 3px filter on application content while any popup is visible (reference-counted for stacked popups), plus a dimmed backdrop; modal surfaces stay sharp in their separate modal layer. Web and Android 12+ support this blur; iOS and older Android keep the dimmed backdrop. Platform filter support: https://reactnative.dev/docs/view-style-props.html#filter . An attempted expo-blur installation was blocked by registry DNS and removed; no dependency or lockfile change is retained. Native blur/dismissal behavior still needs device verification.

## 2026-11-04 — Record deletion confirmation inside its popup

Delete now replaces RecordDetail content with an explicit confirmation in the same popup instead of opening the global confirmation Modal above an already-open Modal. This removes dialog stacking/hidden-confirmation behavior. The mutation stays mounted for busy state and retryable errors; successful acknowledged deletion closes the details popup, and Cancel closes it without deleting. Direct detail pages reuse the same confirmation state. Owner authorization and soft-deletion storage are unchanged.

## 2026-11-04 — Compact expense history

Expense history follows the fuel record presentation: one card with separated tappable rows, amount and expense title, compact category and timestamp, and a details chevron. Rows open the existing centered record details popup with existing edit and owner-only delete confirmation. Expense data, direct detail links and permissions are unchanged.

## 2026-11-04 — Manual meter readings cannot decrease

New Add Meter entries compare each supplied KM/HOURS value independently with the latest active observation strictly earlier than its selected observation timestamp, allowing equality. Show the previous value when the member can read meter history; surface history loading errors with retry. Late observations remain possible and are compared with the preceding observation at their actual time. Remove the reset switch from this form; historical reset/correction data remains intact. Migration 202611040009 enforces the rule on manual record-linked observations under a vehicle row lock and rejects new reset flags for this flow. Existing correction and initial-reading workflows are unchanged. Backend migration must be applied before this guard is active in the connected database.

## 2026-11-04 — Play privacy contact and shared records

The user supplied Mahendra Singh as developer name, `mahendrapuniya92@gmail.com` as public support contact and `https://pooniya.com/projects/gaadipulse` as the website. The website's availability and publishing access have not been established. For account deletion, the user chose to retain shared vehicle records while removing the departing user's identity. This is a product choice, not proof that retaining every field is anonymous or lawful; free-text and vehicle identifiers, retention periods, deletion of personal-only data and provider/backups require further implementation and review. Do not claim deletion is complete based on the existing anonymization job.

## 2026-11-04 — Vehicle pilot access and history

Expose vehicle membership management in the focused release. A verified pilot has the six fuel, expense and meter read/create permissions by default, subject to explicit per-vehicle or member restrictions; pilot edits, deletion and corrections are denied. Pilot history is restricted to today and yesterday in the vehicle time zone at SQL/RLS and in cached UI views. The server policy marker is required before the client grants access or displays pilot records. Existing vehicles in any category may use record forms; the earlier new-vehicle category rollout restriction remains. Full migration-chain and hosted enforcement are not yet verified; see `PILOT_ACCESS.md`.

## 2026-11-05 — Restore paused vehicle and advanced tools

The user requested restoring the focused-release feature register. `releaseFeatures.advancedTools` is enabled, restoring commercial/agricultural/heavy vehicle creation, editable KM/HOURS/BOTH meter settings, progress forms and review, document metadata, reminders, maintenance, reports, analytics and exports. Online-only behavior remains. Existing Pilot limitations remain: fuel/expense/meter history is limited to today and yesterday, Pilot records cannot be edited or deleted, and progress view/submission is available only when an owner explicitly grants it; its history has the same two-day restriction. Photo/file capture, GPS, Hindi and paid plans remain out of scope as already documented. This source change is not proof of deployed backend, real-device or store readiness.

### Home readings and fuel history — 2026-11-05

A reading is ordered by its actual observation time, not entry time. Fuel, expense and manual form observations must be no lower than the preceding active observation and no higher than the next active observation, with equality allowed. Existing history and explicit reset/correction workflows are retained. This permits a truthful late observation without silently backdating it. Home refreshes on focus and after local writes; while active it also polls every 15 seconds for changes from other sessions. This is not a realtime delivery guarantee.

Fuel history is filtered on the server under existing row-level security, returned in pages of 30 with matching count and total, and fetched one record at a time for detail/edit. A fuel author lookup is restricted to readers of that record; only vehicle Owners receive the author's email. Fuel fields and timestamps remain available for future full-to-full analysis; no new insight or inferred average is claimed here.

### Vehicle setup time zone and energy guidance — 2026-11-05

New vehicles default to the IANA zone `Asia/Kolkata` (India/IST, UTC+05:30); choosing a zone is optional, and stored zones are not reduced to fixed offsets because time-zone rules can change. The searchable picker uses the bundled canonical zone catalog generated from Node 24.22.0 / ICU 78.3 / tzdata 2026c; it filters zones unsupported by the current device and retains the current saved alias. Refresh that catalog when updating the runtime's time-zone data. Displayed offsets are current, can change seasonally, and are omitted if the device cannot format them. Source: https://www.iana.org/time-zones and https://www.nplindia.in/clockcode/html/index.php.

Vehicle setup describes the actual `allowedFuelTypes` and `fuelUnit` mapping used by record forms and enforced by migration 005. Conventional petrol/diesel hybrids record engine fuel; the existing plug-in hybrid profile supports petrol and electric charging. Diesel plug-in hybrids are not represented by the existing profiles; `OTHER` accepts litres only. Do not present these limitations as complete support for all real-world configurations. Plug-in hybrids can use other engine fuels in reality: https://afdc.energy.gov/vehicles/electric-basics-phev. Existing fuel history keeps its original fuel/unit after configuration edits. Starting readings are optional, dated by actual observation, and incompatible unsaved readings require confirmation before meter-mode changes clear them.

### Account defaults and currency preservation — 2026-11-05

The existing profile setup now asks for an account time zone, and new vehicles initialize their own time zone from that profile. Existing vehicles retain their own time zones. The authenticated email is displayed from the session and is not editable in this screen. A separate username and currency selection remain unimplemented.

The requested currency preference must not be implemented by changing the INR symbol: existing financial values are INR paise, while shared vehicle ledgers can be created by multiple users. Before enabling other currencies, associate a currency with every financial amount, define immutable legacy INR defaults and safe guarded writes, preserve each record's currency on edits, separate mixed-currency totals/filters/analytics and export currency metadata, and handle older clients. No conversion or currency reassignment is authorized by choosing a preference. Supported currency precision must match parsing and server arithmetic. This remains outstanding work, not a completed onboarding feature.

### Meter history presentation — 2026-11-05

Meter history uses the shared compact fuel/expense row and opens observation details in a sheet. KM and HOURS remain separate observations because matching timestamps alone do not establish that readings belong to the same entry. Show the type filter when the vehicle supports both types or its retained history contains both, so older readings remain accessible after a mode change. Dates continue to use the vehicle's configured time zone even though its name is not displayed on this screen. The More quick-add maintenance shortcut is removed; maintenance entry remains available through expenses.

### Retire Daily Progress — 2026-11-05

Remove user-facing Daily Progress, approvals, form builder, permissions and reports. Preserve existing submissions, form versions, audit history and meter observations rather than deleting user data. An additive migration revokes client RPC/table access and stops automatic form creation and adaptation. Retired implementation remains in source where shared code and historical compatibility still depend on it; it is not reachable through the app routes. The backend migration must be applied separately to disable older clients.

### Profile icon selection — 2026-11-05

Profile icons use an allowlisted Ionicons identifier stored on the profile, not image uploads or remote URLs. Existing profiles default to `person-circle`. The picker and More drawer use the selected icon. Profile reads remain compatible with a backend without the new column; other settings can still be saved there, while a changed icon reports that the database update is required. Currency remains unimplemented under the previously recorded per-record currency and legacy-client requirements; selecting a currency must not imply that the INR-only ledger has changed.

### Archived vehicle access — 2026-11-05

Interpret the requested archive behavior as keeping archived vehicles in a separate Garage section, excluding them from the active vehicle switcher until restored, and preventing record or vehicle-detail writes while archived. Existing data stays readable. Use compact owner actions on vehicle details and retain the member-management entry as an icon. Keep the standard header/Android back navigation; remove the duplicate bottom Back button. An additive server trigger migration hardens additional write paths, in addition to the existing guarded save RPC. No real data is removed.

### Authentication and first-vehicle flow — 2026-11-05

Keep email/password login, Google sign-in, password recovery, verified email sign-up and the existing optional email-code sign-in. Collect email/password/confirmation on one sign-up screen before verification rather than an extra email-only step. Apply the existing display-name profile gate after restored sessions and app deep links, while keeping legal and password recovery reachable; profile-load failures offer retry/sign-out. Account theme is a single System/Light/Dark choice: System follows a detected device appearance and falls back to Light if unavailable. The first vehicle is optional because verified vehicle grants may already exist. See `docs/archieve/AUTH_ONBOARDING_FLOW.md`.

### Insights chart periods and efficiency — 2026-11-05

Insights uses the vehicle time zone and calendar periods: Monday–Sunday, every day of the current month, months of the current year, and recorded years for all time. Fuel efficiency is calculated from the existing valid full-to-full intervals, assigned to the closing fill date; no daily usage is inferred for the intervening days. Each period or bucket average uses total distance divided by total fuel, or total fuel divided by total engine hours, separately for each fuel unit. Dates without a qualifying interval show no interval. Measured KM and HOURS are charted separately. Chart labels and keys identify the values, including periods with no fuel interval.

### Report exports — 2026-11-05

Reports and exports use one snapshot calculation with vehicle-time-zone calendar boundaries, inclusive of the selected week, month or year. All-time has no date bounds. Fuel and meter intervals are calculated using accessible history and assigned to the selected period by the closing observation; the beginning can precede the period. Records use their event timestamp, meter events their reading timestamp, and records without those timestamps use creation time. The export contains active authorized records, active meter observations, interval calculations, summary, period and vehicle metadata; archived records and inaccessible types are excluded. JSON retains structured data, CSV uses one rectangular table with a row type and separate payload columns (nested values remain JSON), and PDF lists the available details for reading/printing. Monetary values ending in `_paise` remain INR paise. Permissions are rechecked while building the export and immediately before delivery; this does not make a downloaded file revocable. Report summary and export are snapshots and can differ if data changes between viewing and exporting.

### Help, appearance, account and reminders — 2026-11-05

Help presents a grouped English FAQ based on current behavior, including role-specific restrictions, online-only operation, interval calculations, local notification limitations and operator-managed deletion. Privacy and terms remain clearly pre-release and require operator review; no unverified retention period or automatic deletion is promised. Appearance is selected only in Settings as one of System, Light or Dark and updates the profile's existing theme field. The More drawer has a persistent sign-out action. The deletion screen reads the user's own existing request and uses the existing guarded RPC: the request immediately revokes memberships and grants and needs operator action; an active primary administrator must first archive administered vehicles. It does not claim that the request itself deletes the account. Reminder suggestions and unimplemented work are in `docs/plan/REMINDERS_PLAN.md`; no reminder scheduler or backend policy was changed.

### Vehicle member management presentation — 2026-11-05

Member management stays scoped to the selected or explicitly linked vehicle. Separate active memberships, unresolved email grants and revoked memberships; resolved grants are represented by their member rather than a second action with potentially stale role information. An unresolved grant may be cancelled, while an active membership may be revoked and a revoked membership requires a deliberate restore confirmation. The protected primary administrator cannot be demoted or revoked in this UI. Pilot controls expose the six currently enforced fuel, expense and meter view/create permissions, which are independent and limited by the existing Pilot history policy. Person-specific overrides remain sparse so changes to vehicle defaults still apply to inherited keys; resetting the visible Pilot overrides preserves other stored keys. Server authorization and role safeguards remain authoritative. Archived vehicles are read-only in this interface. No permission expansion or backend migration was made.

### Vehicle details and member access — 2026-11-05

Place member management directly on the selected vehicle's detail screen for Owners, with active member roles and effective Pilot permission summaries, pending grants, revoked members and Pilot defaults. Retain `/owner/members` as a compatibility route which resolves the requested vehicle strictly and redirects to that vehicle's detail page; the `add=1` link still opens its grant dialog. It must not fall back to a different active vehicle if an explicit vehicle is unavailable. Pilot users do not see the member-management section. The section still verifies Owner access through the existing vehicle-scoped permissions and server RPCs. No role or backend permissions are changed.

### Profile icon database fix — 2026-11-05

Applied the existing additive `202611050015_profile_icons.sql` to the linked Supabase project, recorded its migration history entry in the same transaction, and requested a PostgREST schema reload. This fixes the missing `profiles.avatar_icon` column without deploying the unrelated pending 013, 014, 016 and 017 migrations. Because 015 was intentionally applied out of chronological order, the next deployment of the remaining migrations must first be reviewed with `npx supabase db push --dry-run --include-all`; a plain `db push` currently rejects the earlier pending files. Profile save now refreshes profile metadata when a previously missing icon/country column may have become available, preserving the current form values while checking again. No icon was chosen or saved on a user's behalf.

### Profile country database fix — 2026-11-05

Applied the existing additive `202611050017_profile_country.sql` to the linked database and recorded its migration history in the same transaction, followed by a PostgREST schema reload. Existing profiles retain a null country until the user selects one; this does not change currency or time zone. The profile form's existing capability refresh can detect the newly available field on retry. Migrations 013, 014 and 016 remain pending; review them with `npx supabase db push --dry-run --include-all` before any future deployment, as migrations 015 and 017 were applied separately out of order.

### Sign-in and sign-up presentation — 2026-11-05

Use the user-supplied `assets/media/heroLoginSignUpPage.png` copied unchanged to `assets/images/auth/gaadipulse-auth-hero.png` with the existing `assets/app-icon.png` logo and theme colors for the sign-in and sign-up screens. Display the full supplied artwork without stretching. The feature strip describes fuel/charging, expenses, insights and vehicles; the earlier retired Daily Progress feature is not advertised. Remove the optional email-code entry point from the redesigned sign-in interface as explicitly requested, while retaining the existing routes and sign-up/recovery verification paths. Sign-up collects a name in Supabase Auth metadata; profile setup pre-fills it for explicit review and save, without a new database trigger. A privacy/terms checkbox is required in the sign-up UI before email or Google sign-up; the checkbox is not a server-side consent audit. Existing operator review and publication requirements for pre-release legal text remain open.

### First-time onboarding — 2026-11-05

Authenticated accounts with no saved display name now go to `/onboarding`, including restored sessions and old profile deep links; accounts with a name keep their normal Home and profile routes. A single page with the existing local hero and logo collects name, optional country and editable time zone, then opens Home without requiring a vehicle. The country is suggested from an explicit device locale region, not GPS; IANA tzdata 2026e `zone.tab` provides a suggestion only where a country has one supported zone. Otherwise the valid device zone is shown for review. A manually changed zone is not overwritten by country changes. Profile state is saved through the existing authenticated write. Currency remains INR and is disclosed accurately; country-based currency selection is not implemented until the per-record currency, mixed-currency, and legacy-client safeguards in `docs/plan/INTERNATIONAL_COUNTRY_CURRENCY_ONBOARDING.md` exist. No currency conversion or change to existing records is made.

### Fixed vehicle currency — implementation in progress — 2026-11-05

The intended design fixes each vehicle's currency at creation and remembers the creator's last-used currency for new vehicles. Existing vehicles remain INR, shared members use the vehicle currency, and there is no per-entry currency override or conversion. `docs/plan/FIXED_VEHICLE_CURRENCY.md` records the implementation and rollout gates. New migration 018 is local only: it adds INR-only vehicle/profile currency columns, an immutability guard and an INR-only legacy API wrapper. Its explicit compatibility constraint prevents enabling non-INR while existing app versions can read financial records as INR. The standalone arithmetic foundation tests INR, USD, JPY and KWD precision but is not wired to app forms or reports; the final catalog remains undecided. Multi-currency is not yet available and migration 018 has NOT been deployed.

### Brand and loading states — 5 November 2026

Use the user-supplied logo variants as the brand source, with derived launcher, adaptive, notification and favicon assets generated locally by `scripts/build-brand-assets.mjs`. Home, Garage, Fuel and Expenses use accessible, reduced-motion-aware skeletons only for requests that are actually pending. Existing empty, access and recoverable error states remain authoritative; skeletons do not imply measured progress.

# Password length — 2026-11-06

At the user's request, new passwords use a five-character minimum and a 128-character maximum in the app and local Supabase configuration. Login continues to accept existing shorter passwords. The hosted Supabase Auth policy must be checked separately; changing local configuration does not change the hosted project, and hosted enforcement may impose a higher minimum. Do not report five-character signup as verified until tested against the actual project.

## Authentication shell and missing routes — 2026-11-06

The login, signup, password recovery, password login and email verification routes share a navigator-owned, locally bundled hero. It stays mounted while moving among those routes; its height depends on screen width and is capped, while each form scrolls independently. Legal and OAuth callback remain separate screens. Unknown routes have a home/back recovery screen. This presentation change does not alter authentication or authorization rules.

## 2026-11-21 — Preserve current Supabase data and roll forward schema

The owner authorized a clean database if needed, but chose the existing linked project for the release. The existing project contains active app data, and the six pending migrations were forward-only, so the deployment used `db push --include-all` rather than a destructive reset. Existing progress/form rows remain stored; the retired progress workflows are revoked as intended. A permission-restricted public-schema/data snapshot was saved outside the repository before the migration push.

### Vehicle-fixed record currency and subtype visibility — 2026-11-26

Fuel and expense forms do not offer a currency override. They use the selected vehicle's `default_currency_code`, which is configured during vehicle creation or vehicle settings. Editing a historical record keeps that record's persisted currency to avoid silently reinterpreting its amount. The vehicle subtype grid shows all types for the chosen category by default, while search remains available. Existing subtype IDs and artwork are retained; add a catalog option when a distinct vehicle type is needed.

## Garage add form simplification — 2026-11-28

The add vehicle wizard now selects a broad vehicle category first, combines nickname, make, model, registration and fuel on one details step, and puts subtype in collapsed Additional options. Baseline KM/HOURS fields appear directly in meter setup and remain optional. The primary fuel choices are Diesel, Petrol, Petrol + CNG, Electric and Other; Other reveals the extended fuel list. Added a Three wheeler category using the existing bundled auto-rickshaw illustration pending supplied artwork. Three-wheelers default to KM. The SQL category constraint is extended by an additive migration; no existing data is rewritten.

The details step labels nickname as “Nickname of your vehicle,” uses one full vehicle name field, collects model year separately through the existing `model_year` column, and labels registration as no-spaces. Registration input strips spaces while typing. Optional make, subtype, time zone and currency are grouped in one Additional options panel. Migration `202611280002_vehicle_model_year.sql` extends the guarded save/read RPCs to persist and return model year.

## English locale catalog file — 2026-11-28

Keep all app-authored English copy in `src/lib/i18n/locales/en.json`. `src/lib/i18n.ts` owns locale selection and lookup only. The selected locale may provide a translation; a missing or blank translation falls back to the English catalog. Unsupported locale identifiers resolve to English. English is the default locale.

## Group locale catalogs by app domain — 2026-11-28

Keep translation JSON structured with the same domain sections and keys across locales. The English source has 1,232 leaf strings across app, common, onboarding, authentication, garage, fuel, entries, records, reminders, members, reports, account, currency, help, banners and validation. Runtime lookup supports typed `section.key` paths and existing flat key call sites. Empty or missing locale values always resolve to the matching English value. All registry locales are selectable, including locales with unfinished catalogs.

## Locale registry and incomplete-catalog behavior — 2026-11-28

`src/lib/i18n/locales/registry.json` is the sole registry for app-enabled locale codes and catalog metadata. English remains the canonical catalog and runtime fallback. A partial locale may remain selectable only when the user sees its English-fallback status and the registry records `partial`; it must not be represented as complete or reviewed. UI date, number, and money formatters follow the selected locale; persisted timestamps and integer minor-unit amounts remain unchanged. RTL locales require native/web direction wiring and device verification before release.

### All 45 locale choices — 2026-11-28

Expose the complete current 45-language list in onboarding and Settings from the shared locale registry and shared `LocaleField`. Use `en.json` as the source of truth; a selected locale uses its own non-empty translated values and falls back to the matching English value for blank/missing values. The additive supported-locales migration enables profile persistence. Selection does not imply translation completion: Hindi is complete, while Arabic, Assamese, Bengali, Bodo, Simplified Chinese, and the remaining 38 non-English catalogs are still pending and must remain marked partial in the README/registry. RTL metadata does not itself implement RTL layout.

## Remove Bodo and Kashmiri locale support — 2026-11-30

The active app locale registry now has 43 languages. Bodo (`brx-IN`) and Kashmiri (`ks-IN`) are removed from onboarding, Settings, Expo native locale configuration, runtime catalog imports, and profile validation. Their catalog files are deleted. The additive database migration maps existing profiles using either locale to English and removes both locale rows from `supported_locales`; historical migrations remain unchanged.

## 2026-11-28 — Meter history refresh after save

The meter history screen and record form now share the `[userId, vehicleId, "observations"]` TanStack Query key. After a successful new meter-reading save, the form invalidates and awaits active observation-query refresh before showing success and navigating back, so the latest saved reading appears immediately in history. Other record saves retain background invalidation behavior. No schema or user data changes.

## Performance audit — 2026-11-28

Use existing Expo Router production route laziness; defer root reminder reconciliation until after initial render. Decorative banners load at low image priority. Keep server history pagination bounded to 30-row requests through existing security-invoker RPCs; preserve development preview semantics and complete-history report/insight APIs. Set query data freshness to 30 seconds and cache retention to five minutes for short navigation return paths while preserving user/vehicle scope. Removed `expo-sqlite`, `@supabase/server` and `@supabase/ssr` after confirming the current online-only source has no imports. Device profiling, bundle-size comparison and raster conversion remain unverified and are listed in `docs/archieve/PERFORMANCE_HANDOFF.md`.

## Query/cache and API policy — 2026-11-28

Use TanStack Query for all server state with keys beginning `[userId, vehicleId, domain, ...]` where vehicle-scoped; identity-only account data begins `[userId, ...]`. Default cache freshness is 30 seconds and retention five minutes. Profiles and immutable form definitions use longer freshness; access permissions use 15 seconds and short retention. On native AppState foreground and NetInfo reconnect, revalidate stale active queries. Transient reads retry at most twice with exponential 1/2/4-second backoff capped at eight seconds; authorization/input errors do not retry, and mutations never auto-retry. Supabase requests use query AbortSignals when supported and the shared fetch has a 20-second timeout plus stable timeout/offline error codes. Logout/account change clears the query client; membership revocation removes the affected vehicle’s private cache. Main browse screens support pull-to-refresh; Home prefetches only the permitted 10-row recent fuel query.

## Notifications and reminders — 2026-11-28

Use Expo Push Notifications with Android FCM V1, authenticated installation registration, a Supabase RLS inbox, and a private outbox/delivery log. The scheduled Edge Function accepts a dedicated Vault-stored worker secret and uses server-only service credentials; no service key is bundled. Reminder events are unique by account/event and device, scoped to verified active vehicle members and Pilot visibility. Inbox history remains available when push is denied. Date alerts run at 09:00 vehicle local time; quiet hours and daily limits use the user's profile timezone. Deployment and real-device delivery require operator steps in `docs/NOTIFICATIONS_AND_REMINDERS.md`.

## Play review request policy — 2026-11-28

Only count successful production Fuel, Expense and meter record creation as meaningful actions. Do not request a review until 14 days after first app launch and five successful actions; later attempts require ten additional successful actions and a 90-day cooldown. Count on save, but invoke Expo StoreReview only after navigation to a stable Home screen; store the request timestamp before the native call because Play may suppress prompts without returning whether a review happened. Never ask for a positive rating or gate features on a review. Keep a permanent explicit Rate action separate from the in-app request.

## Supabase database performance — 2026-11-28

Additive migration `202611280006_query_indexes.sql` adds vehicle-scoped list/history and RLS lookup indexes, refreshes planner statistics, and narrows the fuel page CTE to returned columns without changing its RPC contract. Retain existing uniqueness constraints and atomic record writes. Do not normalize/index JSON event timestamps until legacy data is validated and time-zone semantics are preserved. Do not rewrite RLS or change the general financial history response until production plans and all consumers are reviewed. Production EXPLAIN plans, hosted backup/PITR, restore drills, monitoring thresholds and server-side pooler configuration are operational verification items, documented in `DATABASE_PERFORMANCE.md`; the Expo client uses HTTPS/PostgREST and does not hold database connections.

## Application review and update management — 2026-11-28

Approved design: Expo StoreReview + Android Play listing deep links; Expo Updates with `appVersion` runtime compatibility and separate EAS development/preview/production channels; additive Supabase public-read release policy for minimum versions and presentation-only feature flags. A minimum version blocks only when an operator explicitly sets a critical policy. The initial policy row is non-critical and no deployment/flag activation occurred. Optional OTA updates are checked on Android Home with `checkAutomatically: NEVER`, then offered before fetching/reloading; Play updates have a separate optional prompt. What's New and update cards render only on Home. Release version 1.0.8 notes live in `docs/CHANGELOG.md`.

Native EAS builds, channels, staged rollout and rollback have not been exercised. Rollback is through EAS Update's rollback/re-publish operations on the same compatible channel/runtime; native incompatibilities require a new binary. Supabase policy migration is local only. Expo Notifications response emitters are guarded so web startup does not call missing native module methods.

## Onboarding, product analytics and required locale coverage — 2026-11-28

The first unsigned launch shows a short, skippable introduction before sign-in. It explains per-vehicle Owner/Pilot access and directs users toward a first vehicle; the authenticated profile-completion gate remains intact. Garage and Home use inline first-use guidance, and Home shows a weekly/monthly Owner summary from server-filtered history totals plus a separate ten-row recent expense feed. Summary dates use the selected vehicle timezone. Pilot summaries remain hidden because Pilot history is permission/date limited; recent activity continues to use the existing server access rules. No engagement notifications are introduced; tips stay contextual in empty states.

Product telemetry uses a random installation ID only after explicit opt-in. The user approved this consent and event design. The ID stays in secure local storage, events use a strict name/feature/role/version/platform/locale/timing allowlist, no account or vehicle identifier is sent, the client has no analytics-table grants, and raw events are deleted at 90 days. `first_open` means first observed open after opt-in, not a verified Play Store install. The existing resolver has no recipient acceptance flow; a new additive RPC returns only roles from grants resolved for the current verified account so the analytics event can measure that event without a user/vehicle ID. The endpoint uses server-side service credentials and per-install idempotency/rate limits. Production deployment, scheduled retention verification and internal dashboard setup remain operator steps.

### Analytics default and Security control — 2026-11-29

The user's latest direction supersedes the opt-in default above: anonymous analytics is on when no preference has been saved. An explicit saved off preference remains off. A storage read failure resolves off so a saved opt-out cannot accidentally become enabled. The disclosure and switch now live in Settings → Security, and the English/Hindi legal copy states the default and opt-out path. Turning it off stops future events and requests deletion of this installation's events as before. No event payload or retention period changed.

English and Hindi are the required complete UI catalogs. A new `i18n:check:required` command verifies them; other registered catalogs remain partial, use English fallback, and may omit newly added keys. Hindi now includes the previously missing 44 notification, account and timestamp strings plus new onboarding, analytics and dashboard copy. Language preference remains profile-persisted, and the current Intl formatter continues using the active language and separate vehicle timezone.

## QA, release automation, support and growth operations — 2026-11-28

Keep the existing Vitest/PGlite test runner instead of introducing Jest in parallel. Required business logic and migration tests run in the GitHub Actions CI workflow; Maestro native flows are kept separate because they require an installed build, emulator/device and staging accounts. Branch protection, EAS credentials, Play tracks/submission and approval remain operator configuration. In-app Help opens user-reviewed email drafts with app version and OS/device only; no account/vehicle identifiers or logs are attached. Feedback is prioritized by security/data loss, calculation integrity/crash, accessibility and recurring user friction; a public roadmap is explicitly noncommittal until published through a maintained channel. Supabase scaling, alerts, cost-per-active-user and load tests require actual usage and provider billing; do not add precomputed tables, Storage lifecycle policies or scale tiers without measurement. Advanced anomaly detection, budgets, fuel-price trends and fleet comparisons remain roadmap work; existing verified report calculations are preferred over speculative scoring. Play Store keyword, listing and Data Safety changes are not made without an operator review against the released build.

## Insights and Reports redesign — 2026-11-28

Keep the Insights landing screen concise: key totals first, compact trend previews second, section routes third, and interactive chart detail only after an explicit tap. Reuse the installed `react-native-svg` rather than adding another chart dependency. Insights use a bounded `SECURITY INVOKER` aggregate RPC and vehicle-local date bounds; its access depends on existing RLS and `reports.read` plus record-specific permissions. Use query keys scoped to account, vehicle, date bounds, range and grouping, with request cancellation, brief stale caching and invalidation after fuel/expense writes. Preserve currency separation and fuel units; calculations fail visibly if a minor-unit total exceeds JavaScript's safe integer range. The aggregate RPC uses indexed `event_at` columns synchronized from payload timestamps, but the event dates remain vehicle-local in query bucketing. Detailed exports load only after a user chooses an export format, recheck permissions before writing and page meter history. Hide mileage/usage analytics until the bounded query can preserve the existing full-to-full and measured-interval algorithms accurately. The additive analytics migration is local and must be reviewed/deployed by the operator before production use; no hosted database was changed.

### Hosted Insights migration — 2026-11-28

Migrations `202611280005`–`202611280013` were applied to the linked Supabase project in order after a protected snapshot of the existing fuel, expense and supported-locale rows. Each migration and its history entry were committed in the same transaction via the linked Supabase SQL query interface because the direct PostgreSQL endpoint did not complete a handshake from this IPv6-only environment. `db push --dry-run --include-all` subsequently reported the project up to date. Migration 013 backfills active financial records only; archived records are immutable under `guard_ledger_deletion()` and remain excluded from analytics. Initial hosted smoke tests verified Owner and outsider behavior. The full hosted Owner/Pilot/revocation matrix and query planner checks were completed on 2026-11-29; authenticated route/device checks remain limited as detailed in `archieve/STAGE_6_HANDOFF.md`.

### Insights completion follow-up — 2026-11-29

The additive `202611280014_extended_insights.sql` migration provides vehicle-scoped aggregate, Owner-only creator and metadata-only document summary RPCs. It preserves existing `reports.read`, record-level RLS and Owner/Pilot permission policy; Pilots are intentionally not granted report aggregation. Cross-vehicle comparisons are enabled only for vehicles where the authenticated user has reports access to each selected vehicle, and totals remain separated by currency. Fuel-price rates are weighted only within a compatible unit; mileage and fuel-consumption analytics stay unavailable where reliable intervals are not available. Expanded charts export CSV through native sharing; Expo screen orientation is changed only for expanded chart routes. Hosted role-matrix mutation checks run in a transaction and roll back, so no membership or audit data remains changed.

### Vehicle edit picture picker — 2026-11-29

The edit vehicle screen opens the shared popup from its vehicle type picture row. It uses the bundled category and subtype illustrations already used during vehicle creation. The popup holds a temporary selection; closing discards it, and confirming applies category/subtype to the form. The existing save action persists the selection and its corresponding illustration. If the selected type disallows the previous meter mode, the form selects that type's supported default. No separate image upload or image database field is introduced.

### Structural and model-specific vehicle artwork — 2026-11-30

Use 64 distinct structural subtype images across the six existing persisted vehicle categories. Light/heavy commercial and construction/site equipment are picker sections, not new database categories. Keep seven redundant legacy subtype IDs and the generic fallback readable for saved vehicles; no vehicle rows are rewritten. Add five optional unbranded model-specific pictures (Hero Splendor, Royal Enfield Bullet, Mahindra Scorpio, Toyota Fortuner, Mahindra Bolero Camper) selected from entered make/model text, with subtype art as the fallback. The model pictures do not become subtype choices. Keep the square `contain` card and use the shared mint circle behind transparent art. Generated sources are natively 1254 × 1254, so the requested native 4K quality target remains unmet; 512 × 512 app exports were verified. No photo upload, database image field, or remote image dependency is introduced.

### Vehicle artwork background removal — 2026-11-30

Supersedes the mint-circle portion of the artwork decision above. Vehicle pictures now appear as transparent cutouts without a circular backdrop in `SquareArtwork`. Remove the 43 old root-level v2 PNGs that had baked-in circles. Preserve saved subtype IDs by mapping their artwork registry entries to structurally matching transparent v3 files; a transparent standalone trailer and no-disc generic fallback cover the remaining two cases. No database values or user records change. Future replacement pictures should also have transparent backgrounds.

### Garage card row heights — 2026-11-30

Let each Garage grid row take the height of its tallest vehicle card. Stretch the other cards and their full-card touch targets to that row height while keeping the existing responsive column widths. This accommodates optional registration and wrapped role details without imposing one oversized height on every row or clipping larger accessibility text.

### Edit vehicle type picker layout — 2026-11-30

Keep the six vehicle categories as text-only radio choices in two rows of three at the top of the edit popup. The category choices remain visible while the selected category's subtype images scroll below. Use a three-column image grid in this popup when the available width and text scale permit, falling back to fewer columns on narrow screens or larger accessibility text. Keep the creation wizard's larger image grid and the existing confirm-before-applying behavior.

A second tap on the same subtype image within 400 ms applies the picture choice and closes the popup, returning to the edit form without saving the vehicle record. A single tap only selects the image. The popup's picture button applies the same local choice, and the form's Save button remains the only way to persist the edit. Prevent concurrent requests when that form Save button is used.

Keep the edit picker at approximately 75% of the available screen height regardless of the selected category's item count. Its category choices and picture action remain fixed; only the subtype list scrolls. Clamp the height to the safe viewport when needed, including while the keyboard is open. Other shared popups keep their content-sized behavior.

### Single petrol and electric Hybrid choice — 2026-11-30

Offer one Hybrid (petrol + electric) vehicle fuel profile and remove Plug-in hybrid from new selection controls. Hybrid permits both petrol fills and electric charging in the client and fuel-profile trigger. Preserve the stored `PLUGIN_HYBRID` value and its fuel permissions for existing vehicles, and display it using the same Hybrid label rather than rewriting historical rows. The additive SQL migration must be applied before production Hybrid charging is enabled.

### Branded startup loading state — 2026-11-30

During initial sign-in restoration, profile loading and first-run routing, show the app icon with an indeterminate circular loader over a softened, data-free Home silhouette. Do not show the brief “Opening your garage” auth card or a generic row skeleton during startup. Keep error and retry states explicit. The loader follows actual pending work and has no artificial minimum duration or fabricated percentage; on reduced-motion devices the ring remains static.

### Overview skeletons for Home and ledgers — 2026-11-30

Use page-shaped, theme-aware skeletons for Home, Fuel/Charging and Expenses through their entry actions, with layout tokens recorded in `docs/OVERVIEW_SKELETONS.md`. Pulse placeholder bars only; leave card surfaces and gradients steady. Show the full skeleton only while the initial vehicle, access and permitted data needed for the first screen is pending. Reuse the real vehicle card when it has already loaded, and never leave a pending history skeleton visible for a user whose read permission is denied.

Persist the last selected appearance locally so startup, signed-out auth routes, 404 and error screens retain it before or without a profile response. A loaded account profile remains authoritative and refreshes the local preference. Use one root status bar style based on the resolved app theme; only fixed brand gradients retain their chosen colors. Overview skeleton cards use page-specific tinted backgrounds in both light and dark themes.

Use small WebP copies of the existing logo artwork for runtime headers, auth and the startup loader. The loader uses a circular, alpha-masked logo within the circular progress indicator. Keep the high-resolution PNG sources for native app icon and splash configuration; regenerate runtime assets with `npm run assets:logos` after changing the source artwork.
