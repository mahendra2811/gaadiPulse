import { useEffect, useState } from "react";
import { Animated, View } from "react-native";
import { useReducedMotion } from "@/src/hooks/useReducedMotion";
import { palettes, useTheme } from "@/src/lib/theme";
import { t } from "@/src/lib/i18n";
import { GradientSurface } from "./GradientSurface";

type Kind = "home" | "homeActions" | "fuel" | "charging" | "expenses";
type BarWidth = `${number}%`;

/** Structure only: no fabricated vehicle, amount, or permission data. */
export function OverviewSkeleton({
  kind,
  showVehicle = true,
  showSummary = true,
  showAction = true,
  pilot = false,
}: {
  kind: Kind;
  showVehicle?: boolean;
  showSummary?: boolean;
  showAction?: boolean;
  pilot?: boolean;
}) {
  const c = useTheme();
  const dark = c === palettes.dark;
  const tone =
    kind === "expenses"
      ? dark
        ? { card: "#332B25", border: "#594630", bar: "#806344" }
        : { card: "#FFF4E6", border: "#F3DFC1", bar: "#D9B986" }
      : kind === "fuel"
        ? dark
          ? { card: "#203349", border: "#355475", bar: "#6687A7" }
          : { card: "#EDF5FF", border: "#CFE1F6", bar: "#AAC6E4" }
        : kind === "charging"
          ? dark
            ? { card: "#20383C", border: "#376064", bar: "#669698" }
            : { card: "#EAF8F7", border: "#C8E9E5", bar: "#9CCDC9" }
          : dark
            ? { card: "#203A36", border: "#355B50", bar: "#62917F" }
            : { card: "#EAF8F1", border: "#CBEADB", bar: "#A3D1B9" };
  const reduced = useReducedMotion();
  const [opacity] = useState(() => new Animated.Value(0.68));
  useEffect(() => {
    if (reduced) {
      opacity.setValue(0.68);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.32,
          duration: 760,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.72,
          duration: 760,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity, reduced]);

  const bar = (width: BarWidth, height: number, color = c.line, radius = 8) => (
    <Animated.View
      style={{
        width,
        height,
        borderRadius: radius,
        backgroundColor: color,
        opacity,
      }}
    />
  );
  const heading = (withAction = false) => (
    <View
      style={{
        minHeight: withAction ? 56 : 27,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      {bar("38%", 20)}
      {withAction && bar("20%", 14)}
    </View>
  );
  const vehicleCard = (hero = false) => {
    const content = (
      <View
        style={{
          padding: 12,
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
        }}
      >
        <View style={{ flex: 1, gap: 9 }}>
          {bar("72%", 18, hero ? "#FFFFFF" : tone.bar)}
          {bar("48%", 12, hero ? "#FFFFFF" : tone.bar)}
          {bar("62%", 12, hero ? "#FFFFFF" : tone.bar)}
        </View>
        <View
          style={{
            width: "30%",
            maxWidth: 120,
            aspectRatio: 1,
            borderRadius: 16,
            backgroundColor: hero ? "#FFFFFF33" : tone.border,
          }}
        />
      </View>
    );
    return hero ? (
      <GradientSurface
        colors={pilot ? ["#24446E", "#315E92", "#467AAA"] : undefined}
        style={{ borderRadius: 28 }}
      >
        {content}
      </GradientSurface>
    ) : (
      <View
        style={{
          borderRadius: 20,
          borderWidth: 1,
          borderColor: pilot
            ? c === palettes.dark
              ? "#38577D"
              : "#C6D8F5"
            : tone.border,
          backgroundColor: pilot
            ? c === palettes.dark
              ? "#1D304C"
              : "#EDF3FF"
            : tone.card,
        }}
      >
        {content}
      </View>
    );
  };
  const actionTiles = (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
      {[0, 1, 2, 3].map((item) => (
        <View
          key={item}
          style={{
            flexBasis: "45%",
            flexGrow: 1,
            minHeight: 106,
            padding: 14,
            borderRadius: 22,
            borderWidth: 1,
            borderColor: tone.border,
            backgroundColor: tone.card,
            gap: 10,
          }}
        >
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 16,
              backgroundColor:
                c === palettes.dark
                  ? item === 1
                    ? "#4D3C29"
                    : "#24483F"
                  : item === 1
                    ? "#FFF0D1"
                    : "#D9F5EB",
            }}
          />
          {bar(item === 2 ? "72%" : "82%", 14, tone.bar)}
        </View>
      ))}
    </View>
  );

  const homeActions = (
    <>
      {heading()}
      {actionTiles}
    </>
  );
  const isHome = kind === "home" || kind === "homeActions";
  const summaryColors: readonly [string, string, string] =
    kind === "expenses"
      ? ["#78501E", "#96612C", "#92532F"]
      : ["#294A87", "#3764A1", "#2B688D"];

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={t("loading")}
      importantForAccessibility="yes"
      style={{ gap: isHome ? 18 : 12 }}
    >
      {kind === "homeActions" ? (
        homeActions
      ) : kind === "home" ? (
        <>
          {heading(true)}
          {vehicleCard(true)}
          {heading(true)}
          <View
            style={{
              paddingHorizontal: 14,
              paddingVertical: 10,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: tone.border,
              backgroundColor: tone.card,
              gap: 20,
            }}
          >
            {[0, 1].map((item) => (
              <View
                key={item}
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                {bar("36%", 20, tone.bar)}
                {bar("25%", 12, tone.bar)}
              </View>
            ))}
          </View>
          {homeActions}
        </>
      ) : (
        <>
          {showVehicle && vehicleCard()}
          {heading()}
          {bar("30%", 10)}
          {showAction && (
            <GradientSurface style={{ borderRadius: 18 }}>
              <View
                style={{
                  minHeight: 56,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {bar("38%", 16, "#FFFFFF")}
              </View>
            </GradientSurface>
          )}
          {showSummary && (
            <GradientSurface
              colors={summaryColors}
              style={{ padding: 18, gap: 10, borderRadius: 24 }}
            >
              {bar("38%", 14, "#FFFFFF")}
              {bar("52%", 28, "#FFFFFF")}
              {bar("65%", 12, "#FFFFFF")}
            </GradientSurface>
          )}
          <View
            style={{
              minHeight: 56,
              borderRadius: 17,
              borderWidth: 1,
              borderColor: tone.border,
              backgroundColor: tone.card,
              paddingHorizontal: 14,
              justifyContent: "center",
            }}
          >
            {bar("45%", 15, tone.bar)}
          </View>
          {showSummary && (
            <View style={{ flexDirection: "row", gap: 8 }}>
              {[0, 1, 2, 3].map((item) => (
                <View
                  key={item}
                  style={{
                    flex: 1,
                    height: 56,
                    borderRadius: 14,
                    backgroundColor: tone.card,
                    borderWidth: 1,
                    borderColor: tone.border,
                  }}
                />
              ))}
            </View>
          )}
        </>
      )}
    </View>
  );
}
