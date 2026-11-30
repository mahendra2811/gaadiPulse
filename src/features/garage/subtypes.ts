import catalog from "@/assets/vehicle-subtypes/vehicle-catalog.v3.json";
import legacyCatalog from "@/assets/vehicle-subtypes/vehicle-catalog.v2.json";
import { t } from "@/src/lib/i18n";

export type VehicleSubtypeOption = {
  id: string;
  label: string;
  recommended: boolean;
  defaultMeterMode: string;
  section?: string;
};
export function subtypeOptions(category: string): VehicleSubtypeOption[] {
  const items =
    catalog.categories.find((item) => item.id === category)?.subtypes ?? [];
  return [
    ...items,
    {
      id: "other",
      label: "Other Vehicle / Machine",
      recommended: true,
      defaultMeterMode: category === "heavy_machinery" ? "HOURS" : "KM",
      section: "",
    },
  ];
}
export function subtypeLabel(id: string) {
  const item = [...catalog.categories, ...legacyCatalog.categories]
    .flatMap((category) => category.subtypes)
    .find((item) => item.id === id);
  return item ? t(`subtype_${item.id}` as Parameters<typeof t>[0]) : id;
}
export function suggestedSubtypeMeter(id: string) {
  const mode = catalog.categories
    .flatMap((category) => category.subtypes)
    .find((item) => item.id === id)?.defaultMeterMode;
  return mode === "KM" || mode === "HOURS" || mode === "BOTH" ? mode : null;
}
