# GaadiPulse — product and sales guide

**Every Vehicle. Every Detail.**  
**Status:** GaadiPulse is [published on Google Play](https://play.google.com/store/apps/details?id=com.pooniya.gaadipulse) and available for public download. The source and recorded checks below describe feature scope; they do not establish that every device, account or hosted integration has been acceptance-tested. See [current issues](KNOWN_ISSUES.md) and [latest report handoff](STAGE_7_HANDOFF.md).

## 1. Executive overview

**One sentence:** GaadiPulse is an Android-first vehicle logbook that helps an Owner and their authorized Pilots record vehicle costs, readings, documents and reminders, then understand the permitted history through Insights and reports.

**30-second pitch:** Fuel receipts, repairs, meter readings and expiry dates often live in different notebooks and phones. GaadiPulse puts entries against the right vehicle, gives each Pilot only the access the Owner permits, and turns recorded data into clear histories, reminders and shareable financial reports. It works for a personal bike as well as several cars, trucks or machines.

**Two-minute explanation:** An Owner creates vehicles in a Garage, choosing the vehicle type, fuel or energy configuration, meter mode and timezone. They or authorized Pilots enter fuel or charging purchases, other expenses and observed kilometre or operating-hour readings. Vehicle-specific permissions decide who may read or change each type of record. Document details and reminders help track important dates. The Home screen shows recent activity; Insights summarizes permitted records by period, currency and category; Reports produces a printable PDF summary or a transaction CSV. “Every Vehicle. Every Detail.” means a separate, traceable record for each vehicle and an honest distinction between entered facts, calculated values and unknowns. It does **not** mean automatic sensing of real-world journeys or costs.

## 2. Problems and practical value

Scattered receipts obscure total spend; a late meter entry can distort a mileage estimate; an expiry date in one person's calendar can be missed by everyone else. As the number of vehicles grows, the Owner must also know *which* vehicle incurred a cost, *who* entered it, and *who* should be able to see it.

| Situation | Practical use |
| --- | --- |
| One scooter | Enter each fill and repair, record actual readings, see spending by period and keep insurance/PUC dates together. |
| A small delivery fleet | Give drivers per-vehicle Pilot access, review permitted entries and compare recorded spend across vehicles without merging unrelated currencies. |
| Trucks plus an excavator | Track road distance in kilometres and machine use in operating hours. Compare costs where meaningful; do not present hours as kilometres or missing entries as zero activity. |

The app helps answer “What did we record spending?”, “Which categories changed?”, “Which dates need attention?” and “Do we have enough valid readings to discuss efficiency?” It cannot prove an unentered trip, unrecorded purchase or actual fuel consumed from a purchase alone.

## 3. Customers, roles and a working day

**Individual Owner:** one place for records and deadlines. **Multi-vehicle Owner or fleet manager:** a shared logbook and vehicle-by-vehicle visibility. **Pilot/driver:** a focused way to enter and view only authorized work. **Business buyer:** a configurable record and reporting foundation that still needs its own operations, support and release process.

Owner and Pilot are **per-vehicle app roles**, not legal ownership titles. The same person can own one vehicle and be a Pilot on another. Owners assign granular read/create/edit permissions; financial visibility and protected changes are enforced by the server. Email grants become effective only for a verified signed-in identity, without a separate invitation-acceptance screen. A Pilot's capabilities depend on that vehicle's grant and may be narrower than another Pilot's. See [security](SECURITY_AND_RLS.md).

**Owner's day:** open Home, switch vehicles, check recorded activity or upcoming reminders, review costs in Insights, and export a permitted report. **Pilot's day:** select an assigned vehicle, enter an authorized fuel/expense or meter record with its true date and reading, and correct it only if their permissions allow. The Owner can later change or revoke access.

## 4. Screen and feature walkthrough

The four persistent navigation tabs are **Home, Fuel, Expenses and More**. More opens vehicle tools, Insights, Reports, notifications, Settings and Owner controls when permitted. Detail screens and forms open beyond the tabs. The map below reflects current [Expo routes](../app/) and feature code; [SCREEN_MAP.md](SCREEN_MAP.md) has older entries noted under limitations.

| Area and route | What it does and why | Access or limit |
| --- | --- | --- |
| Welcome/onboarding and authentication (`/auth/*`, `/onboarding`) | Skippable role/first-vehicle introduction; sign-up, sign-in, password/reset, email code verification, Google callback and legal text. | Real sign-in needs configured providers and a live backend. |
| Home (`/(tabs)`) | Active vehicle, quick entry, recent permitted activity, first-vehicle guidance, weekly/monthly summaries, reminders and a bell with unread count. | Cards/actions follow the vehicle's permissions; summaries reflect recorded data. |
| Garage (`/garage`, `/garage/add`, `/garage/edit`, `/garage/[id]`) | Search/select vehicles; configure category/subtype, identification, fuel/energy, KM/HOURS/BOTH, timezone and starting readings; view/edit/archive where allowed. | Owner manages vehicle settings; bundled art is illustrative, not a make/model photo. |
| Fuel & charging (`/(tabs)/fuel`, `/records/fuel/*`) | Add, browse, filter, inspect and edit purchases/charges; quantity, unit, price, full/partial status and optional readings. | Read/create/edit are separate permissions. Entry history is not proof of fuel consumed. |
| Expenses and maintenance (`/(tabs)/expenses`, `/records/expenses/*`) | Record non-fuel costs, categories, payment details and service-related expense lines; browse and filter history. | Maintenance is represented through expense records. `/maintenance` currently redirects to Expenses, rather than a separate service screen. |
| Meter readings (`/meters/history`, `/records/meters/*`) | Add dated KM or hour observations, inspect history and corrections/resets. | A missing observation remains missing; corrections retain provenance. |
| Document details and reminders (`/records/documents/*`, `/records/reminders/*`) | Record metadata and expiry dates; create date or meter-based reminders, snooze/complete where allowed. | Metadata is not an uploaded document or official certificate. Advanced tools can be disabled by a remote release flag. |
| Notifications (`/notifications`, `/settings/notifications`) | Account inbox, unread count, mark read, linked record and delivery preferences. | Push needs native FCM and hosted worker setup; permission denial leaves the inbox usable. |
| Owner/member controls (`/owner/members`) | Assign or revoke per-vehicle verified-user access and permissions. | Owner only; backend checks apply. |
| Progress/form builder | Versioned form and progress code exists in `src/features/progress/` and record services. | **Not a current customer destination:** progress routes redirect and no form-builder route is mounted. Do not demo or sell as available. |
| Insights (`/insights/*`) | Vehicle/date filters, cards, chart previews, fuel/expense/maintenance/document detail, full-screen charts and multi-vehicle comparison. | Requires report plus relevant record permissions; see below. |
| Reports (`/reports`) | Active-vehicle period preview, PDF summary and CSV ledger. | Report and underlying record read permissions are rechecked before sharing. |
| Settings, Help and account (`/settings/*`) | Profile, country/timezone, theme, language, notification/security preferences, help/FAQ, email support/bug/feature/calculation report, About/What's New, rate/share/feedback, sign-out and account deletion request. | Email actions require an email app; account deletion has an operator retention process. `/settings/sync` is a compatibility route, not offline sync. |

## 5. Insights and customer reports

Insights uses a simple progression: summary cards, chart previews, detailed sections and expanded charts. The implemented date choices include recent days, weeks, months, quarters, years, all time and a custom range. Relevant screens also offer vehicle, currency, record-type, and Owner-only creator filters. Expanded charts provide selectable values, previous-period comparison, CSV sharing and zoom controls; the comparison screen is limited to eligible vehicles and permitted record types. Maintenance summaries use actual expense categories; document summaries use saved metadata. Simple rule-based observations require recorded data. Some labeled screens and report-style metrics remain narrower than the broader product vision: there is no complete usage/mileage chart suite or arbitrary report template builder.

Fuel **purchased** is not automatically fuel **consumed**. Mileage/efficiency needs valid measured intervals, including qualifying full-to-full fills; missing readings, resets or incompatible units can make it unavailable. Litres, kilograms, kWh, kilometres and hours are not silently added together. Different currencies are displayed separately without assumed exchange rates. See [fuel configuration](FUEL_CONFIGURATION.md) and [report handoff](STAGE_7_HANDOFF.md).

The customer **PDF** is a readable active-vehicle summary: date range, generation date, record counts, fuel and expense spending, totals separated by currency, actual expense categories and a no-records message. The **CSV** is a rectangular permitted fuel/expense ledger with local date, type, category, description, exact recorded amount in currency units, currency, applicable quantity/unit or meter reading, and payment method if recorded. Fuel purchases appear once. Standard exports omit internal IDs, raw payloads, audit fields, reminders, document metadata and standalone meter observations. Generation is on demand, pages through large periods, checks access again before sharing and offers retry on failure. These are private records, **not** audited accounts or official government documents.

## 6. Technology and architecture

**In plain language:** the phone provides forms and charts; Supabase holds signed-in data and decides who may read or change each vehicle's information. The app refreshes server data as needed. A separate scheduled backend component can deliver eligible reminders. Some services, credentials and scheduled jobs must be configured by the operator outside the repository.

### Technical stack for an engineering manager

The table names the **technology actually used**, its responsibility in GaadiPulse and the important delivery boundary. This is an architecture inventory, not a claim that every hosted integration has passed production acceptance.

| Layer | Technology in this repository | GaadiPulse use and management implication |
| --- | --- | --- |
| Mobile application | **React Native, React 19, Expo 58, TypeScript** | One typed mobile codebase for the Android-first user interface. Expo supplies native modules and build tooling; native dependency changes still require a new compatible binary. React Native Web is installed for development/browser access, but web does not establish native feature parity. |
| Navigation and UI | **Expo Router**, React Native components, `@expo/vector-icons` | File-based routes for four primary tabs plus forms, details, Insights and settings. Shared UI components and theme tokens reduce inconsistent screens. |
| Forms and domain validation | **React Hook Form, Zod, TypeScript schemas** | Vehicle and record forms validate typed inputs before submission. The database/RPC repeats critical validation; client checks alone do not authorize a write. |
| Server state and local UI state | **TanStack Query, Zustand** | Query keys scope reads by account, vehicle and filters, with refresh/invalidation after changes. Zustand is limited to UI selection; signed-in records are not stored as an offline local database. |
| Backend and identity | **Supabase Auth, Supabase JavaScript client, PostgreSQL** | Google OAuth, email OTP and password flows connect to signed-in vehicle records through the Supabase HTTPS API. Provider configuration, redirects and live credentials belong to the operating environment. |
| Authorization and data integrity | **PostgreSQL row-level security (RLS), guarded SQL remote procedure calls (RPCs), version-controlled migrations** | The database checks per-vehicle Owner/Pilot membership and financial permissions, validates writes, records audit/operation receipts and rejects stale or duplicate critical operations. Migrations are chronological and reviewed before application to a hosted project. |
| Server jobs | **Supabase Edge Functions** and SQL scheduling scripts | Repository functions cover notification delivery, account-deletion processing and anonymous analytics collection. Their credentials, deployment, schedules and monitoring are external operations, not automatic results of installing the app. |
| Network and secure device state | **NetInfo, bounded fetch/retry logic, Expo SecureStore** | Connectivity and request failures show recovery paths. SecureStore holds refresh tokens and selected device preferences; authenticated account data remains online-only. |
| Notifications | **Expo Notifications, Expo push service, Android FCM** | Token registration, inbox, unread badge, preferences and reminder delivery logic exist. Actual push requires configured FCM credentials, native build, hosted worker and device checks. |
| Insights and media | **`react-native-svg`, Reanimated, Gesture Handler, FlashList, Expo Image** | SVG draws chart previews and detailed charts; gestures support chart zoom; FlashList renders the notification feed; Expo Image serves bundled/display assets. No additional third-party chart package is installed. |
| Exports | **Expo Print, FileSystem and Sharing** | Generates PDF summaries and exact CSV ledgers on demand, then opens the native share/save flow. Native print/share behavior still needs signed-in Android acceptance. |
| Localization and release UX | **Expo Localization, English/Hindi catalogs, Expo Updates, Store Review and Play update integration** | Locale-aware UI, compatible over-the-air JavaScript updates, What's New, review requests and version prompts are implemented in source. Update policy and store behavior need operator configuration and release validation. |
| Source control and CI/CD | **Git, GitHub Actions, npm lockfile, ESLint, Prettier, TypeScript, Vitest** | Git tracks source and schema history. The committed CI workflow runs install, formatting, lint, type, required-locale and test checks plus public Expo config validation on pushes/PRs. It does **not** itself publish a release. |
| Test and release tooling | **Vitest, PGlite, Expo Doctor/config, EAS Build/Submit/Update profiles** | Unit and local database tests cover business logic and migrations. EAS profiles separate development, preview and production channels; the production submit profile targets an internal draft. Future signed upgrades, backup restoration and device acceptance remain operator gates. |

This separation lets a buyer assess ownership clearly: the **repository** contains application code, SQL migrations, Edge Function code, test/CI configuration and EAS profiles; the **operator** supplies Supabase projects, provider and push credentials, secrets, signing/Play access, schedules, backups, monitoring and support. See [architecture](ARCHITECTURE.md), [package manifest](../package.json), [migrations](../supabase/migrations/) and [release process](RELEASE_PROCESS.md).

```text
Android app (Expo) ── signed-in HTTPS reads/writes ──> Supabase Auth + PostgreSQL
       │                                               │ RLS, RPC, migrations
       ├── TanStack Query: account/vehicle/filter cache └── Edge Functions + scheduled jobs
       └── device share sheet / notification inbox         └── Expo push / Android FCM*
```

`*` Delivery requires external credentials, a native build and hosted worker scheduling. The app bundle contains only the publishable Supabase configuration. EAS, Auth providers, push credentials, backups, monitoring and future Play releases are separately operated services.

## 7. Data protection and reliability

Server authorization resolves membership per vehicle. Separate permission keys govern financial reads and writes; hiding a button is not the security boundary. Guarded writes validate inputs, use operation IDs to reduce duplicate submissions, and reject stale revisions. A save is reported successful only after server acknowledgement; an uncertain result keeps the form for retry. Signed-in account data is **online-only**: there is no durable offline record cache, background write queue or offline synchronization. Logout and revocation clear affected private query state. Refresh tokens use device secure storage; report generation rechecks access. Account deletion requests revoke access immediately, while final identity cleanup follows an operator-run retention process. The release operator must verify backups and restore recovery. See [security](SECURITY_AND_RLS.md), [architecture](ARCHITECTURE.md) and [known issues](KNOWN_ISSUES.md).

## 8. Language, accessibility and devices

English and Hindi are the required complete interface catalogs, with persisted language selection. Other selectable catalogs can fall back to English. The app has light/dark/system appearance, an Android-first layout, labelled controls, touch targets, loading/empty/error states and some reduced-motion handling. These source features still need signed-in device acceptance for Hindi overflow at large font sizes, TalkBack, different screen sizes and low-end Android performance. A Pixel 10 emulator reached Sign in; it did not prove all authenticated flows. See [QA matrix](QA_TEST_MATRIX.md).

## 9. Positioning: why choose GaadiPulse?

GaadiPulse combines a vehicle-specific logbook, granular Owner/Pilot collaboration, truthful optional meter readings, structured financial entries, reminder metadata, permission-scoped Insights and practical PDF/CSV exports. It suits a person who wants one understandable record per vehicle and controlled participation by drivers. Its value depends on consistent data entry and on a properly configured, supported live service. No claim of market leadership or superiority is implied.

## 10. Commercialization and revenue options

**These are business proposals, not current paid features.** The source has no paid plan, checkout, billing integration or advertising SDK. Validate demand, entitlement design, support cost, payment operations, legal terms and any current store rules before setting prices.

| Model | Buyer and value | Work, risk and pricing evidence needed |
| --- | --- | --- |
| Paid fleet tier or per-vehicle/organization subscription | Multi-vehicle managers pay for collaboration, reporting and support. | Build billing/entitlements, quotas, invoicing and cancellation; interview buyers and measure active vehicles, support load and service cost. |
| Business licence | An organization licenses use under agreed service terms. | Define seats, hosting, data ownership, uptime/support scope and renewal; validate procurement needs and security requirements. |
| White-label/custom deployment | A business wants its own brand or workflow. | Separate environments, configuration, release maintenance and change control; price only after scoping customization and ongoing operations. |
| Setup, training and support | Teams need onboarding and data-entry habits. | Deliver materials and support capacity; validate time per organization and whether retention improves. |
| Full product/source-code sale | A buyer acquires code and possibly brand, accounts or operational assets. | Due diligence on IP, dependencies, credentials, data transfer consent, assignment rights, handover and post-sale support; value must be negotiated from verified assets and liabilities. |

**Editable unit-economics model (assumptions, not forecasts):** Let `O` = paying organizations, `V` = average billed vehicles per organization, `P_org` = monthly organization fee, `P_vehicle` = monthly per-vehicle fee, `C_cloud` = monthly hosting/provider cost, `C_support` = support/operations cost, `C_payment` = payment costs, and `C_acquisition` = acquisition spend. Then `monthly revenue = O × (P_org + V × P_vehicle)` and `monthly contribution = monthly revenue − C_cloud − C_support − C_payment − C_acquisition`. Set unused fee components to zero. Measure actual conversion, churn, active vehicles and provider invoices before projecting. An initial sales path is a guided demo, a small authorized pilot, data-entry training, feedback, then a measured renewal decision. Retention depends on useful reports and reminders, not unnecessary engagement messages. See [cost runbook](SCALABILITY_COST_RUNBOOK.md).

## 11. Sales and buyer handover kit

**Buyer-facing capability summary:** per-vehicle setup and roles; fuel/charging, expense and reading history; document details and reminders; scoped Insights; PDF summaries and CSV ledgers; English/Hindi interface. **Technical due diligence:** inspect [migrations](../supabase/migrations/), [RLS design](SECURITY_AND_RLS.md), [test/CI scripts](../package.json), [latest handoff](STAGE_7_HANDOFF.md) and [open release gates](KNOWN_ISSUES.md). Require a fresh test environment and device walk-through; do not rely on repository inspection alone.

**Five-minute demo:** (1) show one personal vehicle and an empty/new-vehicle state; (2) add a vehicle with the correct meter mode; (3) enter a fuel purchase and a separate expense; (4) add a truthful dated reading and explain when mileage is unavailable; (5) show a permitted Pilot view; (6) open Insights, then a PDF and CSV; (7) show reminder/document metadata and explain the push setup boundary. Use demo data in a disposable environment, never a real customer's records.

**Common questions and honest answers**

| Question or objection | Answer |
| --- | --- |
| “Will it track vehicles automatically?” | No. Current reports describe what authorized people enter. GPS/telematics would be a separate integration. |
| “Can drivers see all our costs?” | Only the per-vehicle permissions granted to them; financial access is checked on the server. Test your exact role matrix before rollout. |
| “Can we work without internet?” | Signed-in records currently require a connection. Failed saves retain the open form for explicit retry. |
| “Are reminders guaranteed to reach every phone?” | The inbox and scheduling code exist; push delivery needs FCM credentials, worker scheduling, OS permission and device acceptance. |
| “Can we export accounts?” | PDF/CSV provide customer summaries and transaction ledgers, not audited accounts or a full database backup. |
| “Is it live on Play?” | Yes. [GaadiPulse is live on Google Play](https://play.google.com/store/apps/details?id=com.pooniya.gaadipulse) and people can download it from its public listing. Separate tests for future signed upgrades and specific device flows remain on the release checklist. |

To operate the product, a buyer or licensee needs a controlled Supabase environment and ordered migrations, Auth provider/redirect setup, Edge Function secrets and schedules, Android signing/EAS and Play access, notification credentials, backup/restore tests, monitoring, incident/support ownership and a release process. **App access** means using an operator's hosted service; **custom deployment** means a dedicated configured instance; **licensing** defines ongoing usage rights; **product/codebase sale** transfers only the assets and rights explicitly agreed. See [external setup](EXTERNAL_SETUP_AND_RELEASE.md) and [release process](RELEASE_PROCESS.md).

## 12. Future scope — proposals only

| Horizon | Opportunity | Prerequisite and privacy/verification need |
| --- | --- | --- |
| Near term | Finish authenticated native QA, push operations, support processes, backup restore drill and large-dataset measurements. | Real devices, test accounts, staging/prod configuration and operator sign-off. |
| Larger extension | Photo/document upload, richer fleet and maintenance reporting, complete progress/form-builder navigation, business billing and organization administration. | Private storage, file validation, scoped permissions, entitlement design and customer validation. |
| New data/integration | GPS/telematics, OCR, official document links, accounting/fuel-card integrations and broader country/currency support. | External contracts/APIs, explicit location/identity consent, data provenance, retention and accuracy testing. |

The [open proposal index](plan/README.md) covers charging, reminders and international currency/onboarding ideas; a proposal is not a shipped feature.

## 13. Current status and limitations

| Evidence class | What can be said today |
| --- | --- |
| Implemented in source | Four tabs, garage, financial/meter records, per-vehicle permissions, document/reminder metadata, notification inbox, Insights, PDF/CSV Reports, settings/help, English/Hindi, migrations, CI and EAS configuration. Some advanced tools can be remotely disabled. |
| Verified in recorded local/hosted checks | [Stage 7](STAGE_7_HANDOFF.md) reports passing typecheck, lint, formatting, required locale validation and 125 tests; earlier hosted SQL checks covered scoped Insights permissions. These checks have a stated date and scope. |
| Requires device/operator acceptance | Authenticated native flows, FCM delivery and scheduled worker, native share/print dialogs, large Hindi fonts/TalkBack, low-end Android, scale/load behavior, backup restore and future signed Play upgrades. |
| Future or unavailable | GPS, uploads/OCR, paid billing, offline sync, standalone maintenance screen, customer-facing progress/form builder, complete fleet telemetry and broader fully translated languages. |

**Source reconciliation:** [SCREEN_MAP.md](SCREEN_MAP.md) still lists progress and form-builder destinations, but current route files redirect progress and do not mount the form builder; `/maintenance` redirects to Expenses. [ANALYTICS_AND_RETENTION.md](ANALYTICS_AND_RETENTION.md) says analytics defaults on, while current `src/features/analytics/analytics.ts` initializes an unset preference to off; this guide treats analytics as an optional, user-controlled implementation and makes no live collection claim. Older [project reference](../PROJECT_REFERENCE.md) and [known-issues text](KNOWN_ISSUES.md) predate the confirmed public Play listing; historic offline-sync text is superseded by [current architecture](ARCHITECTURE.md). The application and reports support recordkeeping and management decisions; they are neither official government documents nor audited accounts.
