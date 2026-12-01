import { Pressable, Text, View } from "react-native";
import { t } from "@/src/lib/i18n";
import { useTheme } from "@/src/lib/theme";
import { categories } from "./schema";

type VehicleCategory = (typeof categories)[number];

/** Text-only category tabs shared by the add flow and edit image picker. */
export function VehicleCategoryTabs({
  value,
  onChange,
  options = categories,
  disabled = false,
}: {
  value: VehicleCategory;
  onChange: (category: VehicleCategory) => void;
  options?: readonly VehicleCategory[];
  disabled?: boolean;
}) {
  const colors = useTheme();

  return (
    <View
      accessibilityRole="radiogroup"
      style={{
        width: "100%",
        maxWidth: 640,
        alignSelf: "center",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
      }}
    >
      {options.map((category) => {
        const selected = value === category;
        return (
          <Pressable
            key={category}
            disabled={disabled}
            accessibilityRole="radio"
            accessibilityLabel={t(category)}
            accessibilityState={{ checked: selected, disabled }}
            onPress={() => onChange(category)}
            style={({ pressed }) => ({
              flexBasis: "30%",
              flexGrow: 1,
              minWidth: 0,
              minHeight: 56,
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: 6,
              paddingVertical: 8,
              borderWidth: selected ? 2 : 1,
              borderColor: selected ? colors.accent : colors.line,
              borderRadius: 12,
              backgroundColor: selected ? colors.background : colors.surface,
              opacity: disabled ? 0.6 : pressed ? 0.7 : 1,
            })}
          >
            <Text
              style={{
                color: selected ? colors.accent : colors.ink,
                fontSize: 13,
                fontWeight: selected ? "700" : "600",
                textAlign: "center",
              }}
            >
              {t(category)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
