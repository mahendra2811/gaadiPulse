import { Text, View } from "react-native";
import { useNetworkStatus } from "@/src/lib/connectivity";
import { t } from "@/src/lib/i18n";
import { palettes, useTheme } from "@/src/lib/theme";

export function ConnectivityNotice() {
  const dark = useTheme() === palettes.dark;
  const status = useNetworkStatus();
  if (status === "checking" || status === "online") return null;
  const message =
    status === "offline"
      ? t("offline")
      : status === "slow"
        ? t("slowConnection")
        : t("unstableConnection");
  const offline = status === "offline";
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={{
        minHeight: 48,
        justifyContent: "center",
        paddingHorizontal: 16,
        paddingVertical: 10,
        backgroundColor: offline
          ? dark
            ? "#44371F"
            : "#FEF3C7"
          : dark
            ? "#203C55"
            : "#E8F1FA",
      }}
    >
      <Text
        style={{
          color: offline
            ? dark
              ? "#FFE1A1"
              : "#78350F"
            : dark
              ? "#C7E8FF"
              : "#183D5B",
          fontSize: 15,
          lineHeight: 24,
          fontWeight: "600",
        }}
      >
        {message}
      </Text>
    </View>
  );
}
