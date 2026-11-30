# Vehicle artwork and catalog handoff — 30 November 2026

## Background removal follow-up

The shared `SquareArtwork` no longer draws a circular disc. The 43 older root-level v2 PNGs with baked-in backdrops were removed at the user's request. Seven legacy subtype IDs remain in the static registry and use matching transparent v3 pictures; `trailer` and `other` now have separate transparent replacements. No saved vehicle subtype values or database rows were changed. New imagery can be created later as needed.

Follow-up checks: `node scripts/build-vehicle-art.mjs`, `npm run typecheck`, `npm run lint`, Prettier on changed files, `git diff --check`, 66 runtime PNG alpha/corner checks, and `npx expo export --platform android --output-dir /tmp/gaadipulse-no-circle-export` all passed. This export is a bundle smoke test; device visual acceptance remains open.

## Delivered

- Generated 64 individual structural subtype renders and five optional model-specific renders. All source files are transparent 1254 × 1254 PNGs. App exports are transparent 512 × 512 PNGs.
- Replaced the active static subtype registry with v3 pictures while retaining seven legacy image IDs and `other`. The v3 catalog has 64 selectable structures in the six existing database categories. Add Vehicle now offers searchable subtype pictures, with separate light/heavy commercial and construction/site equipment sections.
- The five requested model images appear when entered make/model text matches, including in the Add Vehicle details preview and saved vehicle artwork. Unmatched vehicles use their subtype image. No stored vehicle data or migration was changed.
- Standardized the mint circle behind transparent art: `#D9F5EB` light, `#24483F` dark. The light primary green remains `#147D69`.
- Added English/Hindi subtype and section labels. Other locale files were untouched.

## Files

- `assets/vehicle-subtypes/v3/{masters,runtime}/`, `vehicle-catalog.v3.json`, `index.ts`, `REFINEMENT_PLAN.md`, `README.md`
- `assets/vehicle-models/{masters,runtime}/`, `README.md`
- `scripts/build-vehicle-art.mjs`
- `src/features/garage/{subtypes.ts,VehicleSubtypeSelector.tsx,VehicleForm.tsx,screens.tsx}`
- `src/components/ui/SquareArtwork.tsx`, `src/components/navigation/{VehicleHeader.tsx,HeaderVehicleSwitcher.tsx}`
- `src/lib/{assets.ts,vehicleModelMatch.ts}`, `src/lib/i18n/locales/{en.json,hi.json}`
- `tests/vehicleModelMatch.test.ts`, `docs/{ASSETS.md,ASSET_MANIFEST.md,DECISIONS.md}`

## Validation actually run

| Command/check                                                                              | Result                                                   |
| ------------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| `node scripts/build-vehicle-art.mjs`                                                       | PASS; 72 registry IDs, 64 selectable, legacy IDs covered |
| Sharp metadata check for all 69 runtime pictures                                           | PASS; 512 × 512 with alpha                               |
| `npm run format:check`                                                                     | PASS                                                     |
| `npm run typecheck`                                                                        | PASS                                                     |
| `npm run lint`                                                                             | PASS                                                     |
| `npm run i18n:check:required`                                                              | PASS; English/Hindi complete                             |
| `npx vitest run tests/vehicleModelMatch.test.ts tests/vehicleSetup.test.ts --maxWorkers=1` | PASS; 5 tests                                            |
| `npm test -- --maxWorkers=1`                                                               | PASS; 36 files, 127 tests                                |
| `npx expo config --type public`                                                            | PASS                                                     |
| `npx expo export --platform android --output-dir /tmp/gaadipulse-vehicle-art-export`       | PASS; Android JS bundle and 113 assets exported          |
| `git diff --check` and `git diff --cached --check`                                         | PASS                                                     |

## Remaining quality limits

- The built-in image generator supplied native 1254 × 1254 sources, not native 4K masters. Do not describe the pack as 4K. A future higher-resolution generation/refinement pass would be needed to meet that target.
- The generated pictures were inspected in contact sheets and the five model pictures were reviewed for visible text/badges. Real Android light/dark display, small-phone performance, and the exact visual effect after saving a real authenticated vehicle still need device review. `expo export` is a bundle smoke test, not a signed APK.
- These are illustrative generic renders. They are not verified model-year photographs or manufacturer-approved assets. No manufacturer affiliation is claimed.
