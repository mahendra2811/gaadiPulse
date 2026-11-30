import { SearchField } from "@/src/components/ui/SearchField";
import { useState } from "react";
import { View } from "react-native";
import { AppText, InputField } from "@/src/components/ui";
import { getVehicleSubtypeImage } from "@/assets/vehicle-subtypes";
import { VehicleChoiceGrid } from "./VehicleChoiceGrid";
import { t } from "@/src/lib/i18n";
import { subtypeOptions, subtypeLabel } from "./subtypes";

export function VehicleSubtypeSelector({
  category,
  value,
  onChange,
  onDoublePress,
  disabled = false,
  compact = false,
  showSearch = true,
}: {
  category: string;
  value: string;
  onChange: (id: string) => void;
  onDoublePress?: (id: string) => void;
  disabled?: boolean;
  compact?: boolean;
  showSearch?: boolean;
}) {
  const [search, setSearch] = useState("");
  const options = subtypeOptions(category);
  const manual =
    value === "other" ||
    (!!value && !options.some((item) => item.id === value));
  const term = search.trim().toLowerCase();
  const visible = options.filter((item) =>
    term
      ? `${subtypeLabel(item.id)} ${item.id}`.toLowerCase().includes(term)
      : true,
  );
  const sections = [...new Set(visible.map((item) => item.section || ""))];
  const grouped = sections.length > 2;
  const sectionKeys: Record<string, Parameters<typeof t>[0]> = {
    "Light commercial": "subtypeSectionLightCommercial",
    "Heavy commercial": "subtypeSectionHeavyCommercial",
    Construction: "subtypeSectionConstruction",
    "Site and industrial equipment": "subtypeSectionSiteEquipment",
  };
  return (
    <View style={{ gap: 10 }}>
      {showSearch && (
        <SearchField
          label={t("subtypeSearch")}
          value={search}
          onChange={setSearch}
        />
      )}
      {(grouped ? sections : [""]).map((section) => (
        <View key={section} style={{ gap: 8 }}>
          {grouped && sectionKeys[section] && (
            <AppText large>{t(sectionKeys[section])}</AppText>
          )}
          <VehicleChoiceGrid
            options={visible
              .filter((item) => !grouped || (item.section || "") === section)
              .map((item) => ({
                id: item.id,
                label: subtypeLabel(item.id),
                image: getVehicleSubtypeImage(item.id),
              }))}
            value={manual ? "other" : value}
            disabled={disabled}
            compact={compact}
            onChange={onChange}
            onDoublePress={onDoublePress}
          />
        </View>
      ))}
      {!visible.length && <AppText>{t("subtypeNoMatch")}</AppText>}
      {manual && (
        <InputField
          label={t("subtypeManual")}
          value={value === "other" ? "" : value}
          onChangeText={(text) => onChange(text || "other")}
          editable={!disabled}
          maxLength={80}
        />
      )}
      <AppText muted>{t("subtypeIllustration")}</AppText>
    </View>
  );
}
