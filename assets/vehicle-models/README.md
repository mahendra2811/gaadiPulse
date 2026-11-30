# Unbranded model-specific artwork

Five optional 3D-style vehicle pictures are bundled: Hero Splendor, Royal Enfield Bullet, Mahindra Scorpio, Toyota Fortuner, and Mahindra Bolero Camper. The images contain no intended logo or text. They are generic visual references inspired by the named model families, not verified photographs of a particular model year or manufacturer-approved imagery.

See [PREVIEW.jpg](PREVIEW.jpg) for the five pictures at mobile-card scale. The labels are only in the preview sheet; they are not embedded in the app images.

Each was generated separately as a transparent 1254 × 1254 PNG under `masters/`, then exported at 512 × 512 under `runtime/` for the app. They are not native 4K files. The app selects these pictures from the saved make/model text when it matches; all other vehicles use structural subtype artwork. Model pictures do not create duplicate subtype choices or change saved vehicle data.

The model list and artwork matcher are in `src/lib/assets.ts`. Review any new model render for badges, grille marks, text, and ambiguity before adding it to the static registry.
