import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = "assets/vehicle-subtypes";
const plan = readFileSync(join(root, "REFINEMENT_PLAN.md"), "utf8");
const categoryForHeading = {
  "Two wheelers": "two_wheeler",
  "Three wheelers": "three_wheeler",
  "Four wheelers": "four_wheeler",
  "Light commercial": "commercial",
  "Heavy commercial": "commercial",
  Agriculture: "agricultural",
  Construction: "heavy_machinery",
  "Site and industrial equipment": "heavy_machinery",
};
const rows = [];
let category = "";
let section = "";
for (const line of plan.split("\n")) {
  const heading = line.match(/^### (.*?) — /);
  if (heading && categoryForHeading[heading[1]]) {
    section = heading[1];
    category = categoryForHeading[section];
  }
  const cells = line.split("|").map((cell) => cell.trim());
  if (cells.length !== 7 || !/^`[a-z0-9_]+`$/.test(cells[1])) continue;
  const status = cells[5][0];
  if (!["R", "N", "L", "F"].includes(status)) continue;
  rows.push({
    id: cells[1].slice(1, -1),
    label: cells[2],
    category,
    section,
    status,
  });
}
const ids = rows.map((row) => row.id);
if (new Set(ids).size !== ids.length || rows.length !== 72)
  throw new Error(
    `Unexpected artwork plan: ${rows.length} entries or duplicate IDs`,
  );
const legacyVisuals = {
  electric_motorcycle: "motorcycle",
  electric_scooter: "scooter",
  electric_car: "hatchback",
  hybrid_car: "sedan",
  taxi: "sedan",
  truck: "medium_truck",
  trailer: "trailer",
};
const runtime = readdirSync(join(root, "v3/runtime"));
for (const row of rows) {
  const imageId = legacyVisuals[row.id] ?? row.id;
  if (!runtime.includes(`${imageId}.png`))
    throw new Error(`Missing transparent image: ${row.id} → ${imageId}`);
}

const modes = new Map([
  ...[
    "tractor",
    "tipper",
    "tanker",
    "backhoe_loader",
    "loader",
    "crane",
    "road_roller",
    "grader",
    "skid_steer",
    "telehandler",
    "asphalt_paver",
    "concrete_mixer",
    "concrete_pump_truck",
  ].map((id) => [id, "BOTH"]),
  ...[
    "harvester",
    "power_tiller",
    "crop_sprayer",
    "rice_transplanter",
    "baler",
    "excavator",
    "mini_excavator",
    "bulldozer",
    "generator",
    "compressor",
    "forklift",
    "boom_lift",
    "scissor_lift",
    "mobile_light_tower",
  ].map((id) => [id, "HOURS"]),
]);
const categories = [
  "two_wheeler",
  "three_wheeler",
  "four_wheeler",
  "commercial",
  "agricultural",
  "heavy_machinery",
].map((id) => ({
  id,
  subtypes: rows
    .filter((row) => row.category === id && ["R", "N"].includes(row.status))
    .map((row) => ({
      id: row.id,
      label: row.label,
      section: row.section,
      recommended: true,
      defaultMeterMode: modes.get(row.id) ?? "KM",
    })),
}));
writeFileSync(
  join(root, "vehicle-catalog.v3.json"),
  `${JSON.stringify({ version: 3, categories }, null, 2)}\n`,
);

const lines = [
  "/** Static Metro asset registry. Generated from REFINEMENT_PLAN.md. */",
  'import type { ImageSourcePropType } from "react-native";',
  "",
  "export const VEHICLE_SUBTYPE_IMAGES = {",
  ...rows.map(
    (row) =>
      `  ${row.id}: require("./v3/runtime/${legacyVisuals[row.id] ?? row.id}.png"),`,
  ),
  "} as const satisfies Record<string, ImageSourcePropType>;",
  "",
  "export type VehicleSubtypeId = keyof typeof VEHICLE_SUBTYPE_IMAGES;",
  "export const VEHICLE_SUBTYPES = [",
  ...rows.map(
    (row) =>
      `  { id: "${row.id}", label: ${JSON.stringify(row.label)}, category: "${row.category}", image: VEHICLE_SUBTYPE_IMAGES.${row.id} },`,
  ),
  "] as const;",
  "",
  "export const getVehicleSubtypeImage = (id: string): ImageSourcePropType =>",
  "  VEHICLE_SUBTYPE_IMAGES[id as VehicleSubtypeId] ?? VEHICLE_SUBTYPE_IMAGES.other;",
  "",
];
writeFileSync(join(root, "index.ts"), lines.join("\n"));
console.log(
  `Prepared ${rows.length} registry entries; ${rows.filter((row) => ["R", "N"].includes(row.status)).length} selectable images.`,
);
