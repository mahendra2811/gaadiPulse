# Asset source and integration

`assets/` is the app's checked-in asset source. Keep Metro image references static so the Android bundle can resolve them. `node scripts/build-vehicle-art.mjs` validates the subtype inventory and regenerates its static registry/catalog from the refinement plan.

Runtime artwork includes the 64-image v3 subtype set, transparent legacy-ID equivalents and covered generic vehicle fallback, five model-specific images, onboarding and sign-in illustrations, the current logo variants, and the garage, fuel, expense, progress and reports banners. The launcher icon, web/mobile favicon, and native launch splash use `assets/brand/generated/logo_white_background.png`. `node scripts/build-brand-assets.mjs` regenerates the launcher and favicon from that supplied asset; the adaptive foreground and notification glyph use the matching transparent symbol from `assets/media/logo/new/`.

`assets/vehicle-subtypes/index.ts` is the static registry used by the selector and vehicle cards. `vehicle-catalog.v3.json` supplies the six-category structural subtype catalog. The previous catalog remains for legacy labels. Unknown saved subtype IDs fall back to `other`. `assets/vehicle-models/` adds five optional unbranded make/model images; all others use their structural subtype.

The subtype renders are generic artwork; the five model-specific renders are illustrative, not verified photographs of an exact model/year. User receipts and vehicle photo uploads are not part of the current app. The generated source images are 1254 × 1254, not native 4K. See the READMEs in `assets/vehicle-subtypes/` and `assets/vehicle-models/` for provenance.
