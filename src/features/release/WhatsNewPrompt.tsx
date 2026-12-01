import { useEffect, useState } from "react";
import { View } from "react-native";
import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";
import { usePathname } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { AppButton, AppText } from "@/src/components/ui";
import { Popup } from "@/src/components/ui/Popup";
import { t } from "@/src/lib/i18n";
import { useTheme } from "@/src/lib/theme";

const SEEN_VERSION_KEY = "gaadipulse.whats-new.version.v1";

export function WhatsNewPrompt() {
  const c = useTheme();
  const isHome = usePathname() === "/";
  const version = Constants.expoConfig?.version;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let active = true;
    if (!isHome || !version) return;
    void SecureStore.getItemAsync(SEEN_VERSION_KEY)
      .then((seenVersion) => {
        if (active) setVisible(seenVersion !== version);
      })
      .catch(() => {
        // Release notes are optional UI and must not block the Home screen.
        if (active) setVisible(false);
      });
    return () => {
      active = false;
    };
  }, [isHome, version]);

  const dismiss = async () => {
    setVisible(false);
    if (version) {
      try {
        await SecureStore.setItemAsync(SEEN_VERSION_KEY, version);
      } catch {
        // Keep the current session dismissed even if secure storage is unavailable.
      }
    }
  };

  return (
    <Popup
      visible={visible && isHome}
      onClose={() => void dismiss()}
      placement="center"
      showCloseButton={false}
      footerContent={
        <AppButton
          label={t("whatsNewDismiss")}
          onPress={() => void dismiss()}
        />
      }
      headerContent={
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            paddingBottom: 4,
          }}
        >
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: 18,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: c.primary + "18",
            }}
          >
            <Ionicons name="sparkles-outline" size={26} color={c.primary} />
          </View>
          <AppText large>{t("whatsNewTitle")}</AppText>
        </View>
      }
    >
      <AppText muted>{t("whatsNewUpdates")}</AppText>
      <AppText muted>{t("whatsNewReviews")}</AppText>
    </Popup>
  );
}
