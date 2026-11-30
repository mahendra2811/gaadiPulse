import { useEffect, useState, type ReactNode } from "react";
import {
  Animated,
  Easing,
  Image,
  Platform,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useReducedMotion } from "@/src/hooks/useReducedMotion";
import { t } from "@/src/lib/i18n";
import { useTheme } from "@/src/lib/theme";
import { artwork } from "@/src/lib/assets";

/** A data-free Home silhouette keeps the startup screen branded without exposing cached account data. */
export function StartupLoader() {
  const colors = useTheme();
  const inset = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const [rotation] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reducedMotion) return;
    const loop = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 1050,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [reducedMotion, rotation]);

  const block = (height: number, width: `${number}%` = "100%") => (
    <View
      style={{
        width,
        height,
        borderRadius: 12,
        backgroundColor: colors.line,
      }}
    />
  );
  const card = (children: ReactNode) => (
    <View
      style={{
        padding: 18,
        borderRadius: 22,
        backgroundColor: colors.surface,
        gap: 14,
      }}
    >
      {children}
    </View>
  );

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={t("loading")}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[
          StyleSheet.absoluteFill,
          {
            paddingTop: Math.max(inset.top, 24) + 32,
            paddingHorizontal: 18,
            gap: 18,
            opacity: 0.55,
            ...(Platform.OS === "web" ||
            (Platform.OS === "android" && Number(Platform.Version) >= 31)
              ? { filter: "blur(7px)" }
              : {}),
          },
        ]}
      >
        {block(18, "38%")}
        {card(
          <>
            {block(24, "55%")}
            {block(12, "36%")}
            {block(112)}
          </>,
        )}
        <View style={{ flexDirection: "row", gap: 12 }}>
          <View style={{ flex: 1 }}>{card(block(84))}</View>
          <View style={{ flex: 1 }}>{card(block(84))}</View>
        </View>
        {block(18, "48%")}
        {card(
          <>
            {block(18, "65%")}
            {block(52)}
            {block(52)}
            {block(52)}
          </>,
        )}
      </View>
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: colors.background, opacity: 0.5 },
        ]}
      />
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingBottom: inset.bottom,
        }}
      >
        <View
          style={{
            width: 142,
            height: 142,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Animated.View
            style={{
              position: "absolute",
              width: 142,
              height: 142,
              borderRadius: 71,
              borderWidth: 4,
              borderColor: colors.line,
              borderTopColor: colors.primary,
              borderRightColor: colors.accent,
              transform: [
                {
                  rotate: rotation.interpolate({
                    inputRange: [0, 1],
                    outputRange: ["0deg", "360deg"],
                  }),
                },
              ],
            }}
          />
          <View
            style={{
              width: 116,
              height: 116,
              borderRadius: 58,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#FFFFFF",
              shadowColor: "#071522",
              shadowOpacity: 0.12,
              shadowRadius: 18,
              elevation: 5,
            }}
          >
            <Image
              source={artwork.logoCircle}
              resizeMode="contain"
              accessible={false}
              style={{ width: 116, height: 116, borderRadius: 58 }}
            />
          </View>
        </View>
      </View>
    </View>
  );
}
