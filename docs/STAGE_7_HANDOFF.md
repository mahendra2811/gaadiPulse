# Stage 7 — Customer Reports builder

Date: 2026-11-29

## Implemented

- `/reports` now shows the active vehicle, a week/month/year/all-time selector, and a small preview of permitted fuel/expense record counts and separate currency totals. The preview uses the existing scoped server aggregate; it does not download the ledger on screen open.
- Customer actions are Download PDF summary and Download CSV ledger. JSON was removed from the Reports page.
- The PDF has vehicle name, vehicle-local date range, UTC generation timestamp, total/fuel/expense counts, fuel/expense/combined totals per currency, actual expense category totals, and an empty-period message.
- The CSV has exactly one row per permitted active fuel or expense entry. Its fixed columns are local date, localized type/category, description, exact decimal amount, currency, quantity/unit, KM and hours readings, and payment method when present. Empty cells represent fields that do not apply. Formula-like cells are escaped.
- The report model only retains the projected ledger fields and summaries. Exports exclude IDs, raw payloads, statuses, revisions, reminders, documents, meter observations, and calculated intervals. Fuel purchases appear once.
- On-demand generation uses the existing complete 250-row paginated financial reads. Permissions are checked before loading and again immediately before sharing. Errors provide retry.
- English and Hindi report labels were added. Existing other locale catalogs were not edited.

## Files

- `src/features/reports/screens.tsx`, `ExportActions.tsx`, `reportData.ts`, `csv.ts`, `reportHtml.ts`, `export.ts`
- `src/lib/i18n/locales/en.json`, `hi.json`
- `tests/reportData.test.ts`, `reportCsv.test.ts`
- `docs/ARCHITECTURE.md`, `docs/README.md`, `docs/START_HERE.md`, `docs/CHANGELOG.md`, this handoff

## Validation

| Command | Result |
| --- | --- |
| `npm run typecheck` | PASS |
| `npm run lint` | PASS |
| `npm run format:check` | PASS |
| `npm run i18n:check:required` | PASS; English and Hindi complete |
| `npx vitest run tests/reportData.test.ts tests/reportCsv.test.ts --maxWorkers=1` | PASS; 5 tests |
| `npm test -- --maxWorkers=1` | PASS on standalone rerun; 35 files, 125 tests |
| `git diff --check` | PASS |

An earlier concurrent full-suite run hit the existing 5-second PGlite timeout in `recordDeletion.test.ts`; a standalone rerun passed without raising the default timeout. No database migration or new package is needed. The hosted aggregate RPC was already applied and tested in Stage 6. Native print/share dialogs still require a signed-in Android session for visual acceptance; this task's automated checks verify output structure and permission calls, not the final OS share sheet.
