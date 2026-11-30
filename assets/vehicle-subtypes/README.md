# GaadiPulse — Vehicle Subtypes (v3)

The structural catalog, exact green palette, prompt recipe, and quality target are in [REFINEMENT_PLAN.md](REFINEMENT_PLAN.md). The v3 set contains 64 individually generated transparent 3D-style renders, with 512 × 512 app exports under `v3/runtime/` and 1254 × 1254 native sources under `v3/masters/`. These are not native 4K images.

This folder is the installed subtype artwork source for the Add Vehicle picker and vehicle cards. The v3 subtype images are structural illustrations, not exact make/model photographs. Five optional model-specific artworks live in `assets/vehicle-models/`.

## What is included

- **64** new square **512 × 512 transparent PNG** structural subtype pictures, plus the seven legacy subtype pictures and `other` fallback retained for saved vehicles.
- `index.ts`: **static** Expo/Metro-friendly asset registry using `require('./filename.png')`. Do not construct dynamic `require()` paths at runtime.
- `vehicle-catalog.v3.json`: 64 visible structural subtype choices in the six persisted app categories and their meter suggestions. `vehicle-catalog.v2.json` remains for old saved subtype labels.

The app's active selector is `src/features/garage/VehicleSubtypeSelector.tsx`. `scripts/build-vehicle-art.mjs` checks the image inventory and regenerates the static registry and v3 catalog from the plan.

## Runtime use

Import a subtype image from the static registry. The existing `SquareArtwork` component uses a square frame and `resizeMode="contain"` for the picker, Home/Garage cards, vehicle details, and smaller thumbnails.

### Prevent distortion

- **Never** use `resizeMode="stretch"` for these images.
- Use `contain` and a stable frame (`aspectRatio: 1`, or a centered fixed height).
- Do not overlay a second vehicle category picture over a subtype image.
- Do not use `ImageBackground` with `cover` and crop away the wheels.
- Use the exact subtype ID instead of fuzzy string matching (e.g. `motorcycle` versus `scooter`).
- The pictures are illustrative references, **not guaranteed to be exact model/year photos**.

## Default meter preferences

- Two-wheelers and four-wheelers: `KM` (editable).
- Road commercial vehicles: `KM` (editable). Tipper can _suggest_ `BOTH`.
- Tractor, construction machinery and agricultural equipment: `HOURS` or `BOTH` suggestions as appropriate; always editable by the owner.
- Vehicle meter modes govern future forms: `KM`, `HOURS`, or `BOTH`. They are not derived from the illustration or registration number.

## Technical notes

The original v2 pictures were cropped from composition sheets and remain only where needed for legacy IDs. Each v3 picture was generated individually at 1254 × 1254, then downscaled for phone cards. Generation provenance and visual specifications are documented in [REFINEMENT_PLAN.md](REFINEMENT_PLAN.md).

## License / use

Generated specifically for the GaadiPulse project. These are generic subtype illustrations and do not imply affiliation with any manufacturer. Some current details still need the visual badge/grille audit described in the refinement plan.
