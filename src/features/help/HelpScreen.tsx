import { useState } from "react";
import { Linking, Platform, Pressable, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Screen, AppText, Card, useToast } from "@/src/components/ui";
import { useTheme } from "@/src/lib/theme";
import { helpSections } from "./content";
import { t } from "@/src/lib/i18n";
import Constants from "expo-constants";
import { MenuRow } from "@/src/components/ui/premium";

const SUPPORT_EMAIL = "mahendrapuniya92@gmail.com";

export default function HelpScreen() {
  const theme = useTheme();
  const [open, setOpen] = useState<string | null>(null);
  const toast = useToast();
  const openSupport = async (subject: string, body = "") => {
    const version = Constants.expoConfig?.version ?? "unknown";
    const device = `${Platform.OS} ${String(Platform.Version)}`;
    const url = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${body}\n\nApp version: ${version}\nDevice: ${device}`)}`;
    try {
      if (!(await Linking.canOpenURL(url))) throw new Error("MAIL_UNAVAILABLE");
      await Linking.openURL(url);
    } catch {
      toast(t("feedbackUnavailable"), "warning");
    }
  };
  return (
    <Screen title={t("helpTitle")} compact>
      <AppText muted>{t("helpDescription")}</AppText>
      <Card style={{ padding: 16 }}>
        <AppText large>{t("helpContactTitle")}</AppText>
        <AppText muted>{t("helpContactPrivacy")}</AppText>
        <MenuRow
          label={t("helpContactSupport")}
          icon="mail-outline"
          tone="blue"
          onPress={() => void openSupport("GaadiPulse support")}
        />
        <MenuRow
          label={t("helpReportBug")}
          icon="bug-outline"
          tone="coral"
          onPress={() =>
            void openSupport(
              "GaadiPulse bug report",
              "What happened?\nSteps to reproduce:\nExpected result:\nActual result:",
            )
          }
        />
        <MenuRow
          label={t("helpSuggestFeature")}
          icon="bulb-outline"
          tone="amber"
          onPress={() =>
            void openSupport(
              "GaadiPulse feature suggestion",
              "What would you like to do?\nHow would it help?",
            )
          }
        />
        <MenuRow
          label={t("helpReportCalculation")}
          icon="calculator-outline"
          tone="mint"
          onPress={() =>
            void openSupport(
              "GaadiPulse calculation review",
              "Vehicle calculation to review:\nExpected result:\nObserved result:\nRelevant record dates (do not include private identifiers):",
            )
          }
        />
      </Card>
      {helpSections.map((section) => (
        <Card key={section.title} style={{ padding: 16 }}>
          <AppText large>{section.title}</AppText>
          {section.questions.map((item) => {
            const expanded = open === item.question;
            return (
              <View
                key={item.question}
                style={{ borderBottomWidth: 1, borderColor: theme.line }}
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={item.question}
                  accessibilityState={{ expanded }}
                  onPress={() => setOpen(expanded ? null : item.question)}
                  style={{
                    minHeight: 56,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                    paddingVertical: 10,
                  }}
                >
                  <Text
                    style={{
                      flex: 1,
                      color: theme.ink,
                      fontWeight: "600",
                      fontSize: 15,
                    }}
                  >
                    {item.question}
                  </Text>
                  <Ionicons
                    name={expanded ? "chevron-up" : "chevron-down"}
                    size={19}
                    color={theme.muted}
                  />
                </Pressable>
                {expanded && (
                  <Text
                    style={{
                      color: theme.muted,
                      lineHeight: 21,
                      paddingBottom: 14,
                    }}
                  >
                    {item.answer}
                  </Text>
                )}
              </View>
            );
          })}
        </Card>
      ))}
    </Screen>
  );
}
