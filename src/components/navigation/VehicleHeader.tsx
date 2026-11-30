import { useState } from "react";
import { View, Text } from "react-native";
import { SquareArtwork } from "@/src/components/ui/SquareArtwork";
import { subtypeLabel } from "@/src/features/garage/subtypes";
import { vehicleArt } from "@/src/lib/assets";
import { useActiveVehicle } from "@/src/features/garage/hooks";
import { Card } from "@/src/components/ui";
import { GradientSurface } from "@/src/components/ui/premium";
import { palettes, useTheme } from "@/src/lib/theme";
import { t } from "@/src/lib/i18n";
import { r, recordCopy } from "@/src/features/records/copy";

export function VehicleHeader({
  vehicleId,
  hero = false,
}: {
  vehicleId?: string;
  onSelect?: (id: string) => void;
  disabled?: boolean;
  allowSwitch?: boolean;
  hero?: boolean;
} = {}) {
  const { vehicle: activeVehicle, data } = useActiveVehicle();
  const vehicle = vehicleId
    ? data?.find((v) => v.id === vehicleId)
    : activeVehicle;
  const colors = useTheme();
  const [textWidth, setTextWidth] = useState(0);
  const [badgeWidth, setBadgeWidth] = useState(0);
  const [roleAfterFuel, setRoleAfterFuel] = useState(false);
  if (!vehicle) return null;
  const title =
    vehicle.nickname ||
    vehicle.registration_number ||
    vehicle.model ||
    vehicle.brand ||
    subtypeLabel(vehicle.subtype);
  const owner = vehicle.role === "OWNER";
  const dark = colors === palettes.dark;
  const ink = hero ? "#FFFFFF" : colors.ink;
  const muted = hero
    ? owner
      ? "#D0F0E8"
      : "#D7E6FF"
    : owner
      ? colors.muted
      : dark
        ? "#C0D4F1"
        : "#485F84";
  const detailName = vehicle.model.trim() || vehicle.brand.trim();
  const showDetailName =
    !!detailName && detailName.toLowerCase() !== title.toLowerCase();
  const energy =
    r(vehicle.energy_type as keyof typeof recordCopy) ??
    vehicle.energy_type.replaceAll("_", " + ");
  const darkBadge = !hero && dark;
  const badgeBackground = owner
    ? darkBadge
      ? "#24483F"
      : "#D9F5EB"
    : darkBadge
      ? "#293C5F"
      : "#E5ECFF";
  const badgeInk = owner
    ? darkBadge
      ? "#9DE4CE"
      : "#087565"
    : darkBadge
      ? "#B3CBFF"
      : "#3157BF";
  const roleBadge = (
    <View
      onLayout={(event) => {
        const width = Math.round(event.nativeEvent.layout.width);
        if (width !== badgeWidth) setBadgeWidth(width);
      }}
      style={{
        backgroundColor: badgeBackground,
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 3,
        flexShrink: 0,
      }}
    >
      <Text style={{ color: badgeInk, fontSize: 12, fontWeight: "700" }}>
        {t(owner ? "owner" : "pilot")}
      </Text>
    </View>
  );
  const content = (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      <View
        onLayout={(event) => {
          const width = Math.round(event.nativeEvent.layout.width);
          if (width !== textWidth) setTextWidth(width);
        }}
        style={{ flex: 1, minWidth: 0, gap: 7, justifyContent: "center" }}
      >
        {textWidth > 0 && badgeWidth > 0 && (
          <Text
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            pointerEvents="none"
            onTextLayout={(event) =>
              setRoleAfterFuel(event.nativeEvent.lines.length > 1)
            }
            style={{
              position: "absolute",
              opacity: 0,
              width: Math.max(1, textWidth - badgeWidth - 8),
              fontSize: 18,
              fontWeight: "800",
            }}
          >
            {title}
          </Text>
        )}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text
            numberOfLines={roleAfterFuel ? undefined : 1}
            style={{
              color: ink,
              fontSize: 18,
              fontWeight: "800",
              flexShrink: 1,
            }}
          >
            {title}
          </Text>
          {!roleAfterFuel && roleBadge}
        </View>
        {!!vehicle.registration_number &&
          vehicle.registration_number !== title && (
            <Text style={{ color: muted, fontSize: 13 }}>
              {vehicle.registration_number}
            </Text>
          )}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 5,
          }}
        >
          {showDetailName && (
            <Text style={{ color: muted, fontSize: 12 }}>{detailName}</Text>
          )}
          {showDetailName && (
            <Text style={{ color: muted, fontSize: 12 }}>·</Text>
          )}
          <Text style={{ color: muted, fontSize: 12 }}>{energy}</Text>
          {roleAfterFuel && roleBadge}
        </View>
      </View>
      <View style={{ width: "30%", maxWidth: 120, flexShrink: 0 }}>
        <SquareArtwork
          source={vehicleArt(
            vehicle.category,
            vehicle.subtype,
            vehicle.brand,
            vehicle.model,
          )}
        />
      </View>
    </View>
  );
  return hero ? (
    <GradientSurface
      colors={owner ? undefined : ["#24446E", "#315E92", "#467AAA"]}
      style={{ padding: 12, shadowColor: owner ? "#0B403B" : "#203C69" }}
    >
      {content}
    </GradientSurface>
  ) : (
    <Card
      style={{
        padding: 12,
        ...(owner
          ? {}
          : {
              backgroundColor: dark ? "#1D304C" : "#EDF3FF",
              borderColor: dark ? "#38577D" : "#C6D8F5",
            }),
      }}
    >
      {content}
    </Card>
  );
}
