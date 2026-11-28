import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { AppText, Card } from "@/src/components/ui";
import { SectionHeading } from "@/src/components/ui/premium";
import { errorMessage } from "@/src/lib/errors";
import { t } from "@/src/lib/i18n";
import { useTheme } from "@/src/lib/theme";
import {
  disableAnalytics,
  enableAnalytics,
  getAnalyticsConsent,
  subscribeAnalyticsConsent,
} from "./analytics";

export function AnalyticsConsentCard() {
  const colors = useTheme();
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [deletePending, setDeletePending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const unsubscribe = subscribeAnalyticsConsent(setEnabled);
    void getAnalyticsConsent().then((value) => {
      if (active) setEnabled(value);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const toggle = async () => {
    if (enabled === null || busy) return;
    setBusy(true);
    setError("");
    try {
      if (enabled) {
        await disableAnalytics();
        setDeletePending(false);
      } else {
        await enableAnalytics();
        setDeletePending(false);
      }
    } catch (cause) {
      if (enabled && !(await getAnalyticsConsent())) {
        setEnabled(false);
        setDeletePending(true);
      } else {
        setError(errorMessage(cause));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card style={{ padding: 16, gap: 12 }}>
      <SectionHeading title={t("analyticsTitle")} />
      <AppText muted>{t("analyticsDescription")}</AppText>
      <Pressable
        accessibilityRole="switch"
        accessibilityLabel={t("analyticsEnable")}
        accessibilityState={{
          checked: enabled === true,
          disabled: enabled === null || busy,
        }}
        disabled={enabled === null || busy}
        onPress={() => void toggle()}
        style={({ pressed }) => ({
          minHeight: 64,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: enabled ? colors.primary : colors.line,
          backgroundColor: enabled ? colors.background : colors.surface,
          paddingHorizontal: 14,
          paddingVertical: 10,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          opacity: pressed || busy ? 0.7 : 1,
        })}
      >
        <Text
          style={{
            color: colors.ink,
            fontSize: 16,
            lineHeight: 24,
            fontWeight: "600",
            flex: 1,
          }}
        >
          {enabled === null
            ? t("loading")
            : enabled
              ? t("analyticsEnabled")
              : t("analyticsDisabled")}
        </Text>
        <View
          style={{
            width: 54,
            height: 32,
            borderRadius: 16,
            backgroundColor: enabled ? colors.primary : colors.line,
            padding: 3,
            justifyContent: "center",
          }}
        >
          <View
            style={{
              width: 26,
              height: 26,
              borderRadius: 13,
              backgroundColor: colors.surface,
              alignSelf: enabled ? "flex-end" : "flex-start",
            }}
          />
        </View>
      </Pressable>
      {deletePending && <AppText muted>{t("analyticsDeletePending")}</AppText>}
      {!!error && <AppText muted>{error}</AppText>}
    </Card>
  );
}
