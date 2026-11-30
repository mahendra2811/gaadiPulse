export type VehicleModelArtId =
  | "hero_splendor"
  | "royal_enfield_bullet"
  | "mahindra_scorpio"
  | "toyota_fortuner"
  | "mahindra_bolero_camper";

/** Match entered names without making a model picture another vehicle subtype. */
export function vehicleModelArtId(
  category: string,
  brand: string,
  model: string,
): VehicleModelArtId | null {
  const name = `${brand} ${model}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  const has = (word: string) => new RegExp(`(?:^| )${word}(?: |$)`).test(name);
  if (category === "two_wheeler") {
    if (has("splendor") && (has("hero") || !brand.trim()))
      return "hero_splendor";
    if (has("bullet") && (name.includes("royal enfield") || !brand.trim()))
      return "royal_enfield_bullet";
  }
  if (category === "four_wheeler") {
    if (has("scorpio") && (has("mahindra") || !brand.trim()))
      return "mahindra_scorpio";
    if (has("fortuner") && (has("toyota") || !brand.trim()))
      return "toyota_fortuner";
  }
  if (
    (category === "commercial" || category === "four_wheeler") &&
    has("bolero") &&
    has("camper") &&
    (has("mahindra") || !brand.trim())
  )
    return "mahindra_bolero_camper";
  return null;
}
