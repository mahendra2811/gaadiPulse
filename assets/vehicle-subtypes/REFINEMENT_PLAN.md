# GaadiPulse vehicle subtype artwork and catalog plan

**Plan created 29 November 2026; implementation updated 30 November 2026.** All 64 selectable structural renders have now been generated individually and exported as 512 × 512 transparent PNGs. The built-in generator produced 1254 × 1254 native masters, so these are **not native 4K** images. The original 4K specification below remains a future quality target, not a completed claim. Five additional unbranded model-specific renders live in `assets/vehicle-models/`.

**Background update:** The user removed the circular backdrop from the app. All active subtype registry entries now use transparent runtime assets; seven saved legacy IDs resolve to transparent equivalents, with a separate transparent trailer render and a covered generic vehicle for `other`. The 43 older v2 PNGs with baked-in backgrounds were removed. Earlier circle/composite guidance below is historical and is superseded by this update; any future image must have a transparent background and no backdrop disc.

## 1. What is in the app today

- The folder contains **43 PNG files**, all **512 × 512, RGB**, plus a static Metro `require()` registry and `vehicle-catalog.v2.json`. The current file corners are uniformly RGB `249,252,251` (`#F9FCFB`); the pale circular scenery inside the files varies by picture. They are upscaled from composition sheets, so 512 pixels is the file size, not proof of native 512-pixel detail or a 4K master.
- Add Vehicle has six persisted categories: `two_wheeler`, `three_wheeler`, `four_wheeler`, `commercial`, `agricultural`, and `heavy_machinery`. The catalog still has only four groups; the app special-cases three-wheelers and splits the combined `agriculture_heavy` group at runtime. The next catalog should express the six real categories directly.
- The subtype picker and Home/Garage cards use the same `SquareArtwork` square frame with `contain`. Garage cards are two columns on phones, three at wider widths. The subtype choice is currently inside Additional options on the Add Vehicle form; category art also appears in the category grid, header, review, and vehicle details. A new picture needs to work at both large square-card and small thumbnail sizes.
- The current images mix near-photo and illustration styles. `sedan.png` and `taxi.png` are effectively the same sedan body with a taxi sign. `scooter.png` and `electric_scooter.png` have the same basic body. `auto.png` currently covers both fuel auto and e-rickshaw although those can have different cabins. `container_truck.png` reads more like a plain box-body truck than a recognizable ISO-container carrier. `moped.png` needs a clearer step-through/light-frame distinction. Several car and truck fronts show recognizable badge/grille details; the final pack needs explicit visual review at full resolution.
- The runtime brand colors are **primary green `#147D69`** in light mode, **accent green `#24C48E`**, and light mint icon background **`#D9F5EB`**. Dark-mode primary text is `#8CE2BF`; dark mint icon background is `#24483F`. The current vehicle circles do **not** share one exact green token. For the new pack, standardize the circle to `#D9F5EB` in light mode and `#24483F` in dark mode, with `#147D69` for selected borders/text. Do not paint the whole vehicle green.

## 2. Catalog rules

1. A subtype describes a **visible body or machine structure**. Fuel, electric drive, hybrid drive, taxi use, school use, and ownership are separate data. A sedan used as a taxi stays `sedan`; an electric SUV stays `suv`. Energy can influence a future optional artwork variant, but must not create a duplicate subtype choice.
2. Keep existing stored IDs readable and their old artwork registered. Hide redundant IDs from **new selection** only after the replacements and migration-free compatibility mapping are tested. Never rewrite saved vehicle rows just to change an image.
3. Keep the six persisted categories for this image project. Present **Light Commercial** and **Heavy Commercial** as sections within `commercial`; **Construction** and **Site/Industrial Equipment** as sections within `heavy_machinery`. This gives the requested browsing clarity without changing database category IDs. All sections can have search and an `Other` manual option.
4. A subtype appears in exactly one new-selection section. A physical structure can be used in many jobs; classify it by the structure shown. `tipper` includes dumper trucks, so do not add a second identical `dumper` choice. `backhoe_loader` includes the loader/backhoe combination and must not be pictured like a wheel loader.
5. Unpowered trailers need a truthful meter/expense model before they become a new choice. Keep the legacy `trailer` image and saved IDs; do not present a powered-truck workflow as if a standalone trailer has an odometer or fuel tank.
6. `Other` remains a manual fallback, represented by one generic vehicle concealed under a cover so its subtype is not implied. Unknown saved custom subtype strings must still display their text with a safe generic picture.

**Status key:** `R` = existing ID, regenerate its image; `N` = add a genuinely new structural subtype and image; `L` = legacy saved ID/image retained, hidden from new choices; `F` = generic fallback. Colors below are **generic familiar colors**, not a manufacturer's exact paint or trademarked livery. The “visual brief” column is the per-image subject clause for the prompt in section 4.

### Two wheelers — persisted category `two_wheeler`

| ID                     | New display name     | Visual brief: structure that must be clear                                      | Main body color | Status |
| ---------------------- | -------------------- | ------------------------------------------------------------------------------- | --------------- | ------ |
| `motorcycle`           | Standard motorcycle  | Upright commuter road bike, exposed engine, simple tank, two equal wheels       | Deep blue       | R      |
| `scooter`              | Scooter              | Step-through floorboard, enclosed front apron, small wheels                     | Pearl white     | R      |
| `moped`                | Moped                | Lightweight step-through tube frame, small engine, visibly slimmer than scooter | Mint green      | R      |
| `sports_motorcycle`    | Sport motorcycle     | Forward-leaning road bike, full fairing, compact tail                           | Racing green    | R      |
| `cruiser_motorcycle`   | Cruiser motorcycle   | Low seat, long wheelbase, relaxed handlebars, exposed engine                    | Gloss black     | R      |
| `touring_motorcycle`   | Touring motorcycle   | Tall windscreen, panniers, upright travel geometry                              | Metallic blue   | R      |
| `adventure_motorcycle` | Adventure motorcycle | Tall suspension, upright dual-purpose body, high windscreen and luggage         | Desert sand     | N      |
| `dirt_motorcycle`      | Off-road motorcycle  | Knobby tires, high fenders, narrow seat, no road fairing                        | Orange          | N      |
| `electric_motorcycle`  | Electric motorcycle  | Legacy electric road bike; body form overlaps motorcycle                        | Existing image  | L      |
| `electric_scooter`     | Electric scooter     | Legacy electric scooter; body form overlaps scooter                             | Existing image  | L      |

### Three wheelers — persisted category `three_wheeler`

| ID                    | New display name        | Visual brief                                                                                | Main body color        | Status |
| --------------------- | ----------------------- | ------------------------------------------------------------------------------------------- | ---------------------- | ------ |
| `auto`                | Passenger auto rickshaw | Three wheels, driver cab, open passenger rear with canopy                                   | Green with yellow roof | R      |
| `e_rickshaw`          | Passenger e-rickshaw    | Three wheels, taller open-sided passenger carriage, bench seating, no motorcycle-style nose | Blue and white         | N      |
| `cargo_three_wheeler` | Cargo three-wheeler     | Three wheels, compact cab, visibly separate rear cargo box or open load bed                 | Blue                   | N      |

### Four wheelers — persisted category `four_wheeler`

| ID             | New display name       | Visual brief                                                                                | Main body color  | Status                   |
| -------------- | ---------------------- | ------------------------------------------------------------------------------------------- | ---------------- | ------------------------ |
| `hatchback`    | Hatchback              | Short rear overhang and liftgate, compact five-door body                                    | Silver           | R                        |
| `sedan`        | Sedan                  | Separate bonnet, cabin, and enclosed boot; four doors                                       | Pearl white      | R                        |
| `compact_suv`  | Compact SUV            | Shorter raised crossover body, clear hatch, moderate ground clearance                       | Slate grey       | R                        |
| `suv`          | Large SUV              | Taller, longer body, generous cabin, substantial ground clearance                           | Dark blue        | R                        |
| `muv`          | MPV / people mover     | Long family cabin, lower stance than SUV, three seating rows                                | Champagne silver | R                        |
| `jeep`         | Off-road 4×4           | Boxy off-road body, high clearance, rugged tires; **no Jeep name or seven-slot grille**     | Forest green     | R; rename label, keep ID |
| `coupe`        | Coupe                  | Low two-door roofline and short rear cabin                                                  | Deep red         | N                        |
| `convertible`  | Convertible            | Low passenger car with open or folded roof                                                  | Sky blue         | N                        |
| `estate_wagon` | Estate / station wagon | Sedan-length bonnet with extended roof and rear cargo hatch                                 | Graphite         | N                        |
| `motorhome`    | Camper / motorhome     | Self-propelled living cabin with coach-built roof and side windows, distinct from cargo van | Warm white       | N                        |
| `electric_car` | Electric car           | Legacy powertrain choice; body overlaps car subtypes                                        | Existing image   | L                        |
| `hybrid_car`   | Hybrid car             | Legacy powertrain choice; body overlaps car subtypes                                        | Existing image   | L                        |

### Light commercial — section within persisted category `commercial`

| ID              | New display name | Visual brief                                                                | Main body color        | Status           |
| --------------- | ---------------- | --------------------------------------------------------------------------- | ---------------------- | ---------------- |
| `van`           | Cargo van        | Enclosed panel van with solid cargo sides and compact cab                   | White                  | R; clarify label |
| `pickup`        | Pickup           | Passenger-style cab with open rear pickup bed                               | Silver                 | R                |
| `mini_truck`    | Mini truck       | Very small cab-over truck with open flat load bed                           | White                  | R                |
| `light_truck`   | Light box truck  | Small cab-over commercial truck with a separate enclosed cargo box          | White                  | R; clarify label |
| `passenger_van` | Passenger van    | Tall van with clearly visible side windows and seating rows                 | White                  | N                |
| `minibus`       | Minibus          | Short bus body, multiple passenger windows, distinct from full-size bus     | White with blue accent | N                |
| `ambulance`     | Ambulance        | High-roof medical van with generic medical cross, no service name or number | White with red accent  | N                |
| `taxi`          | Taxi             | Legacy use-based sedan; visually overlaps `sedan`                           | Existing image         | L                |

### Heavy commercial — section within persisted category `commercial`

| ID                    | New display name           | Visual brief                                                                   | Main body color                   | Status                     |
| --------------------- | -------------------------- | ------------------------------------------------------------------------------ | --------------------------------- | -------------------------- |
| `medium_truck`        | Medium rigid truck         | Mid-size rigid truck with cargo side panels, two axles                         | Orange                            | R                          |
| `heavy_truck`         | Heavy rigid truck          | Large multi-axle rigid load truck, visibly longer/heavier than medium truck    | White                             | R                          |
| `tipper`              | Tipper / dumper truck      | Hinged rear dump bed visibly distinct from cargo truck; bed safely lowered     | Yellow                            | R                          |
| `bus`                 | Full-size bus              | Long single-deck passenger body, multiple windows and two axles                | White with blue accent            | R                          |
| `tanker`              | Tanker truck               | Rounded cylindrical tank mounted on powered truck chassis                      | Silver                            | R                          |
| `container_truck`     | Container carrier          | Tractor and clearly ribbed ISO shipping container on chassis; no freight logos | White cab, muted orange container | R; fix existing silhouette |
| `flatbed_truck`       | Flatbed truck              | Heavy powered truck with open flat load deck, no box or dump body              | Blue                              | N                          |
| `concrete_mixer`      | Concrete mixer truck       | Powered truck with unmistakable rotating mixing drum and rear chute            | White and yellow                  | N                          |
| `refuse_truck`        | Waste collection truck     | Compactor body and rear loading mechanism                                      | Municipal green                   | N                          |
| `car_carrier`         | Vehicle transporter        | Multi-level car carrier truck, generic unbranded cars as cargo                 | Silver                            | N                          |
| `tractor_unit`        | Tractor unit / prime mover | Heavy truck cab with exposed fifth wheel and no trailer attached               | Red                               | N                          |
| `fire_engine`         | Fire engine                | Emergency truck with ladder/hose equipment; no agency name, crest, or text     | Red                               | N                          |
| `concrete_pump_truck` | Concrete pump truck        | Heavy truck with folded articulated pumping boom and stabilizers               | White and red                     | N                          |
| `truck`               | Truck                      | Legacy generic choice overlapping medium/heavy rigid trucks                    | Existing image                    | L                          |
| `trailer`             | Standalone trailer         | Legacy unpowered semitrailer image; retain for saved records                   | Existing image                    | L                          |

### Agriculture — persisted category `agricultural`

| ID                  | New display name            | Visual brief                                                                    | Main body color  | Status |
| ------------------- | --------------------------- | ------------------------------------------------------------------------------- | ---------------- | ------ |
| `tractor`           | Farm tractor                | Agricultural tractor with large rear wheels, small front wheels, no loader      | Green            | R      |
| `harvester`         | Combine harvester           | Self-propelled combine with wide front header and grain body                    | Green            | R      |
| `power_tiller`      | Power tiller                | Compact two-wheel walk-behind motorized tiller with handles                     | Red              | N      |
| `crop_sprayer`      | Self-propelled crop sprayer | Tall crop-clearance chassis with wide folded spray booms                        | Yellow and green | N      |
| `rice_transplanter` | Rice transplanter           | Small self-propelled paddy machine with rear planting mechanism                 | Teal             | N      |
| `baler`             | Self-propelled baler        | Powered field machine with bale chamber and pickup, not a passive towed trailer | Red              | N      |

### Construction — section within persisted category `heavy_machinery`

| ID               | New display name  | Visual brief                                                                           | Main body color | Status                     |
| ---------------- | ----------------- | -------------------------------------------------------------------------------------- | --------------- | -------------------------- |
| `excavator`      | Crawler excavator | Tracked upper body, single long digging boom and bucket                                | Yellow          | R                          |
| `backhoe_loader` | Backhoe loader    | Wheeled machine with front loader bucket **and** rear digging arm                      | Yellow          | R; remove “JCB” from label |
| `loader`         | Wheel loader      | Large four-wheel front loader bucket, no rear digging arm                              | Yellow          | R                          |
| `crane`          | Mobile crane      | Truck-mounted telescopic crane boom, folded hook, wheels                               | Yellow          | R; clarify label           |
| `road_roller`    | Road roller       | Front steel compaction drum and rear tires, road work body                             | Yellow          | R                          |
| `bulldozer`      | Bulldozer         | Tracked crawler with broad front push blade, no excavator boom                         | Yellow          | R                          |
| `grader`         | Motor grader      | Long articulated chassis and centered grading blade                                    | Yellow          | R                          |
| `skid_steer`     | Skid-steer loader | Very compact four-wheel loader with lift arms beside the cab                           | Yellow          | N                          |
| `telehandler`    | Telehandler       | Wheeled lifting machine with forward telescopic boom and forks                         | Yellow          | N                          |
| `asphalt_paver`  | Asphalt paver     | Tracked road paving machine, front hopper and rear screed                              | Yellow          | N                          |
| `mini_excavator` | Mini excavator    | Compact tracked excavator with short boom; visibly smaller than full crawler excavator | Orange          | N                          |

### Site and industrial equipment — section within `heavy_machinery`

| ID                   | New display name        | Visual brief                                                         | Main body color  | Status               |
| -------------------- | ----------------------- | -------------------------------------------------------------------- | ---------------- | -------------------- |
| `generator`          | Site generator          | Enclosed portable generator cabinet on skids; no vehicle cab         | Yellow           | R                    |
| `compressor`         | Towable air compressor  | Small wheeled compressor cabinet with tow hitch, no engine cab       | Sand beige       | R                    |
| `forklift`           | Forklift                | Compact counterweight truck with vertical mast and forks             | Yellow           | R                    |
| `boom_lift`          | Boom lift               | Self-propelled wheeled base, folded articulated boom and work basket | Yellow           | N                    |
| `scissor_lift`       | Scissor lift            | Self-propelled low base, folded crossed lift arms and work platform  | Orange           | N                    |
| `mobile_light_tower` | Mobile light tower      | Wheeled site equipment with folded mast and multiple floodlights     | White and yellow | N                    |
| `other`              | Other vehicle / machine | One generic vehicle fully concealed under a draped cover; recognizable as a vehicle, with its subtype hidden | Deep forest green cover | F; covered generic fallback |

This is **64 distinct new-selection structural subtypes**: 35 existing structures refreshed and 29 genuinely new ones. Seven redundant or unsupported legacy IDs stay readable, and `other` remains the fallback. Before coding, verify this count and every ID against the registry automatically; the tables above are the canonical proposed roster, not an assertion that all choices are already implemented. Do not add a long list of nearly identical trims, model years, brands, or fuel versions.

Suggested meter modes remain editable: two/three/four wheelers and road commercial structures default to `KM`; tractor and road-moving construction machines may suggest `BOTH`; mostly stationary or field machines such as harvester, generator, compressor, and lifts may suggest `HOURS`. Decide each new ID's exact suggestion in the catalog manifest before integrating its image. A visual subtype never overrides the owner's actual meter configuration.

## 3. Exact visual system for every picture

| Property      | Required specification                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Master        | Target a **native-detail 4096 × 4096** square master for each approved image. Inspect source detail at 100%; an upscaled 512 image does not qualify as 4K. If the generation tool cannot output true 4K, record its native size and use a deliberate high-quality refinement workflow before claiming 4K.                                                                                                                                              |
| App asset     | One optimized **512 × 512** square PNG per visible subtype, matching today's logical dimensions and static Metro mapping. Keep 4K masters outside the runtime bundle. Consider a larger hero variant only if measured device sharpness requires it.                                                                                                                                                                                                    |
| Object        | One generic, physically plausible vehicle or machine, photorealistic **3D product render**, front three-quarter view, wheels/tracks entirely visible, consistent left-facing orientation where practical. Slightly elevated camera, 45–55 mm lens feel, soft studio light, grounded contact shadow. No dramatic perspective.                                                                                                                           |
| Framing       | Vehicle centered with about 8–12% safe margin on each side; roughly 72–82% of frame width for normal vehicles. Tall cranes/booms scale to fit their entire outline. Never crop mirrors, wheels, tracks, buckets, ladders, or hooks.                                                                                                                                                                                                                    |
| Backdrop      | Preferred master: **transparent** vehicle and soft transparent shadow. Compose in the UI with a clean card surface and one mint circular disc behind the vehicle: light disc `#D9F5EB`, dark disc `#24483F`, about 70% of square width. Until a layered renderer is shipped, export a 512 composite on `#F9FCFB` with the same `#D9F5EB` disc so existing `SquareArtwork` keeps working. Do not bake scenery, roads, trees, or text into the new pack. |
| Brand         | No manufacturer badge, name, logo, monogram, distinct trademark grille, license-plate text, dealership mark, stock watermark, or misleading exact-model likeness. Generic lights/grilles are acceptable after review. A readable `TAXI`, `JCB`, or brand badge is a rejection.                                                                                                                                                                         |
| Color         | Use the specific familiar body color in the roster, held consistent across the pack. Avoid bright green for every type; reserve the brand greens for the UI disc and accents. Use plausible neutral tires, windows, metal, and machine safety details.                                                                                                                                                                                                 |
| Accessibility | Shape must be recognizable without depending on color. The subtype label stays as actual UI text; no text inside images. Check light and dark cards and small thumbnail contrast.                                                                                                                                                                                                                                                                      |

The existing card surface is `#FFFFFF` in light mode and `#1A2B3C` in dark mode; app page background is `#F4F7FB` light / `#101B29` dark. The new layered version should use these tokens instead of assuming an opaque white picture will look correct in dark mode. Keep `resizeMode="contain"` and the square frame; do not stretch or crop the art.

**Home/Garage card recommendation:** retain the current full-width square image panel and compact text caption below it. Center the realistic vehicle in front of the mint disc, with no landscape or photographic room background. Keep the circle independent of subtype so a red tractor, green auto, white sedan, and yellow excavator all feel like one family. Use the primary green `#147D69` for the active-card outline and selection cues, not for a large opaque card fill. In the smaller header/switcher thumbnail, use the same asset and circle at a reduced size; check that small details remain legible.

## 4. Prompt recipe and one-by-one creation

Use **one image generation per `R` or `N` row** of the roster, not a sheet of many vehicles. Insert its exact display name, visual brief, and main body color from the table into this prompt. Keep camera, lighting, and framing words identical for the whole set:

> Single **[display name]**, with **[visual brief]**, in **[main body color]**. Generic India-relevant vehicle or machine design, structurally accurate, premium photorealistic 3D product render, realistic materials and mechanical parts, full vehicle visible, front-left three-quarter view, slightly elevated camera, consistent scale, soft studio daylight, restrained contact shadow, transparent background, centered in a square 4096 × 4096 composition with generous clear margins. No people, road, building, scenery, words, numbers, license plate, badges, company marks, manufacturer grille, watermark, or exact existing model likeness. The structure must be immediately distinct from **[closest neighboring subtype(s)]**.

For each row, add a short **contrast clause** from its nearest neighbor: `sedan` vs `hatchback` (boot vs liftgate), `compact_suv` vs `suv` (length/height), `moped` vs `scooter` (exposed light frame vs enclosed apron), `auto` vs `e_rickshaw` (cab shape), `mini_truck` vs `pickup` (cab-over vs passenger cab), `light_truck` vs `medium_truck` (size and cargo box), `container_truck` vs `light_truck` (ISO container chassis vs box), `tipper` vs `flatbed_truck` (dump bed vs flat deck), `backhoe_loader` vs `loader` (rear digging arm), `excavator` vs `mini_excavator` (machine scale), `boom_lift` vs `scissor_lift` (arm vs crossed platform). Add other neighbor pairs during review.

For a subtype with a legally or mechanically sensitive symbol, omit symbols entirely if they cannot be rendered generically. Keep prompts about vehicle **type**, never a named brand or model. “Famous color” is a visual cue, not a promise that all real vehicles of that type have that color.

### Per-image production loop

1. Pick the next row in catalog order. Record ID, category, nearest visual neighbors, intended color, and meter suggestion in a manifest. Check that the ID is unique and not a saved-data alias collision.
2. Generate its 4K-target master as a single vehicle. Check native dimensions and zoomed detail; regenerate or refine if the subject is malformed, soft, text-bearing, branded, or too similar to a neighbor.
3. Inspect the master at full size for wheel count, geometry, safety details, logo/grille shapes, plates, stray text, and artifacts. Review a thumbnail beside its nearest neighbors. An image does not pass because its filename is different.
4. Produce one 512 square runtime PNG using the approved shared framing and disc. Check image edges, subject occupancy, compression, and how it appears at typical 150–180 dp card width and ~40–64 dp thumbnail width. Save the master, runtime image, exact prompt, generation provenance, and review result.
5. Integrate that approved file into a **staging registry/catalog** with a static `require()` and English/Hindi labels. Test its category, optional meter default, new-selection visibility, old-ID fallback, and the same picture in Add Vehicle, Home/Garage, details, header, and switcher. Only then move to the next row.
6. Repeat. Switch the app to the complete new visual set **together** after all required images pass, so customers do not see a mixture of old illustration styles and new 3D renders. Keep original files in version control for rollback and saved legacy IDs.

### Checks before release

- Automated inventory: each selectable ID maps to exactly one picture and one section; every static `require()` points to a real 512 square file; all saved legacy IDs and unknown strings resolve safely.
- Duplicate review: compare perceptual hashes to flag near-identical pixels, then inspect by eye for structural duplication. A different color alone does not make a new subtype.
- Visual review: every image is unbranded, sharp at the card's actual size, consistently angled, clearly colored, uncropped, readable in light/dark mode, and distinguishable from its nearest neighbor.
- App review: test 320/360 dp Android widths, large font scale, reduced motion, no blank frames, no wrong cached subtype after vehicle switch, and edit/review consistency. Keep current `contain` sizing.
- Run relevant format, lint, strict TypeScript, i18n required-catalog, unit tests, Expo config, and Android smoke checks when code/assets are integrated. Document actual pass/fail results; artwork planning alone needs no app build claim.

## 5. Implementation order after this plan is accepted

1. Correct the catalog model and labels first: six persisted category IDs, four UI sections within commercial/heavy machinery, 64 selectable structural IDs, seven hidden legacy IDs, and `other`. Keep optional subtype selection and saved custom text working. Apply English/Hindi locale changes only; other locale catalogs continue runtime English fallback.
2. Implement the shared art framing so the same neutral render works in the existing square picker, Home/Garage, edit/review, small header and dark mode. Decide after a device preview whether the circle is drawn at runtime or exported in the 512 composite; use the exact colors in section 1 either way.
3. Generate and integrate each subject in roster order, one by one, with the checks above. Prioritize the first six category representatives (`motorcycle`, `auto`, `suv`, `medium_truck`, `tractor`, `excavator`) so category cards can be previewed early, then finish the rest of each category. No fake image placeholders for unapproved new types.
4. Complete the duplicate/brand audit, asset-size review, Android visual review, and validation. Update `README.md`, `docs/ASSETS.md`, and the asset manifest to reflect the final count and actual provenance. Record any catalog decisions in `docs/DECISIONS.md`.

**Open implementation detail:** 64 native 4K masters can be large. Preserve them in an unbundled source archive (Git LFS or another durable project asset store chosen at implementation); ship only optimized mobile files in the app. Never label simple enlargement as a native 4K render.
