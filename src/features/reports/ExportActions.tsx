import { Pressable, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useTheme } from "@/src/lib/theme";
import { t } from "@/src/lib/i18n";

type Format = "csv" | "pdf";
const formats = [
  { id: "pdf", labelKey: "reportDownloadPdf", icon: "document-text-outline" },
  { id: "csv", labelKey: "reportDownloadCsv", icon: "grid-outline" },
] as const;
export function ExportActions({
  disabled,
  onExport,
}: {
  disabled: boolean;
  onExport: (format: Format) => void;
}) {
  const colors = useTheme();
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {formats.map((format) => (
        <Pressable
          key={format.id}
          accessibilityRole="button"
          accessibilityLabel={t(format.labelKey)}
          accessibilityState={{ disabled }}
          disabled={disabled}
          onPress={() => onExport(format.id)}
          style={({ pressed }) => ({
            flexBasis: 130,
            flexGrow: 1,
            opacity: disabled ? 0.45 : pressed ? 0.8 : 1,
          })}
        >
          <View
            style={{
              minHeight: 88,
              borderRadius: 18,
              borderWidth: 1,
              borderColor: colors.line,
              backgroundColor: colors.surface,
              alignItems: "center",
              justifyContent: "center",
              gap: 7,
              padding: 14,
            }}
          >
            <Ionicons name={format.icon} color={colors.primary} size={25} />
            <Text
              style={{
                color: colors.ink,
                fontWeight: "700",
                fontSize: 14,
                textAlign: "center",
              }}
            >
              {t(format.labelKey)}
            </Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
}
