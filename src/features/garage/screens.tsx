import { PageSkeleton } from "@/src/components/ui/PageSkeleton";
import { OverviewSkeleton } from "@/src/components/ui/OverviewSkeleton";
import { isPilotHistoryVisible } from "@/src/features/members/history";
import { usePermissions } from "@/src/features/records/hooks";
import { VehicleMembersSection } from "@/src/features/members/screens";
import { useCurrentTime } from "@/src/hooks/useCurrentTime";
import { SquareArtwork } from "@/src/components/ui/SquareArtwork";
import { Timestamp } from "@/src/components/ui/Timestamp";
import { SearchField } from "@/src/components/ui/SearchField";
import { r } from "@/src/features/records/copy";
import { Dashboard } from "@/src/features/dashboard/Dashboard";
import { useVehicleAccess } from "@/src/hooks/useVehicleAccess";
import { useCallback, useEffect, useState } from "react";
import { View, Text, Pressable, useWindowDimensions } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import {
  SectionHeading,
  MotionPress,
  InfoRows,
} from "@/src/components/ui/premium";
import { useTheme } from "@/src/lib/theme";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { useVehicles, useActiveVehicle } from "./hooks";
import { useLatestReadings } from "./useLatestReadings";
import { archiveVehicle } from "./api";
import {
  Screen,
  AppText,
  Card,
  AppButton,
  EmptyState,
  ErrorState,
  ConfirmDialog,
  useToast,
} from "@/src/components/ui";
import { VehicleHeader } from "@/src/components/navigation/VehicleHeader";
import { subtypeLabel } from "./subtypes";
import { vehicleArt } from "@/src/lib/assets";
import { formatNumber, t } from "@/src/lib/i18n";
import { useSession, useAccountId } from "@/src/features/auth/session";
import { useProfile } from "@/src/features/auth/profile";
import { useQuery } from "@/src/lib/query";
import { unreadNotificationCount } from "@/src/features/notifications/api";
import { dateInZone } from "@/src/features/progress/schema";
function permissionsAllowFuel(
  value: Record<string, boolean | number> | undefined,
) {
  return value?.["fuel.read"] === true;
}
export function Garage() {
  const query = useVehicles();
  const active = useActiveVehicle();
  const [search, setSearch] = useState("");
  const [gridWidth, setGridWidth] = useState(0);
  const { fontScale } = useWindowDimensions();
  const columns =
    gridWidth < 260 || fontScale >= 1.8
      ? 1
      : gridWidth >= 700 && fontScale < 1.5
        ? 3
        : 2;
  const cardWidth =
    gridWidth > 0
      ? Math.min((gridWidth - (columns - 1) * 10) / columns, 360)
      : undefined;
  const colors = useTheme();
  const vehicles =
    query.data?.filter((v) =>
      `${v.nickname} ${v.registration_number ?? ""} ${v.model} ${subtypeLabel(v.subtype)}`
        .toLowerCase()
        .includes(search.toLowerCase()),
    ) ?? [];
  const groups = [
    {
      title: t("activeVehicles"),
      items: vehicles.filter((vehicle) => !vehicle.archived_at),
    },
    {
      title: t("archivedVehicles"),
      items: vehicles.filter((vehicle) => !!vehicle.archived_at),
    },
  ];
  return (
    <Screen
      title={t("garage")}
      loading={query.isPending}
      compact
      banner="garage"
      onRefresh={() => void query.refetch()}
      refreshing={query.isRefetching}
    >
      <AppText muted>{t("uiGarageHint")}</AppText>
      {(query.data?.length ?? 1) > 0 && (
        <AppButton
          label={t("add")}
          onPress={() => router.push("/garage/add")}
        />
      )}
      <SearchField value={search} onChange={setSearch} />
      {query.error ? (
        <ErrorState
          message={query.error.message}
          retry={() => void query.refetch()}
        />
      ) : query.isPending ? (
        <PageSkeleton shape="garage" />
      ) : query.data?.length === 0 ? (
        <>
          <EmptyState
            title={t("addFirstVehicle")}
            body={t("introFirstVehicle")}
            action={
              <AppButton
                label={t("addFirstVehicle")}
                onPress={() => router.push("/garage/add")}
              />
            }
          />
          <Card style={{ padding: 16, gap: 8 }}>
            <AppText large>
              {t("firstVehicleProgress")
                .replace("{done}", "0")
                .replace("{total}", "2")}
            </AppText>
            <AppText>{t("introFirstVehicle")}</AppText>
          </Card>
        </>
      ) : (
        <>
          {!query.isPending && !vehicles.length && (
            <EmptyState
              kind="search"
              title={t("emptySearchTitle")}
              body={t("uiNoSearchResults")}
              action={
                <AppButton
                  secondary
                  label={t("uiClearSearch")}
                  onPress={() => setSearch("")}
                />
              }
            />
          )}
          {groups
            .filter((group) => group.items.length > 0)
            .map((group) => (
              <View key={group.title} style={{ gap: 10 }}>
                <SectionHeading title={group.title} />
                <View
                  onLayout={(event) =>
                    setGridWidth(event.nativeEvent.layout.width)
                  }
                  style={{
                    width: "100%",
                    maxWidth: 1080,
                    alignSelf: "center",
                    flexDirection: "row",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    alignItems: "stretch",
                    gap: 10,
                  }}
                >
                  {group.items.map((v) => {
                    const isActive =
                      !v.archived_at && active.vehicle?.id === v.id;
                    return (
                      <View
                        key={v.id}
                        style={{ width: cardWidth, minWidth: 0, gap: 6 }}
                      >
                        <MotionPress
                          fill
                          style={{ flexGrow: 1 }}
                          label={`${t("details")}: ${v.nickname || v.registration_number || v.model || subtypeLabel(v.subtype)}${v.nickname && v.registration_number && v.registration_number !== v.nickname ? `, ${v.registration_number}` : ""}, ${t(v.role === "OWNER" ? "owner" : "pilot")}${v.archived_at ? `, ${t("archived")}` : active.vehicle?.id === v.id ? `, ${t("uiActiveVehicle")}` : ""}`}
                          onPress={() =>
                            router.push({
                              pathname: "/garage/[id]",
                              params: { id: v.id },
                            })
                          }
                        >
                          <View
                            style={{
                              flex: 1,
                              overflow: "hidden",
                              borderRadius: 20,
                              backgroundColor: colors.surface,
                              gap: 8,
                              borderWidth: isActive ? 2 : 1,
                              borderColor: isActive
                                ? colors.primary
                                : colors.line,
                              shadowColor: "#163B46",
                              shadowOpacity: 0.05,
                              shadowOffset: { width: 0, height: 3 },
                              shadowRadius: 8,
                              elevation: 1,
                            }}
                          >
                            <SquareArtwork
                              source={vehicleArt(
                                v.category,
                                v.subtype,
                                v.brand,
                                v.model,
                              )}
                              radius={0}
                            />
                            <View
                              style={{
                                paddingLeft: 10,
                                paddingRight:
                                  v.role === "OWNER" && !v.archived_at
                                    ? 58
                                    : 10,
                                paddingBottom: 10,
                                minHeight: 80,
                                gap: 5,
                              }}
                            >
                              <View
                                style={{
                                  flexDirection: "row",
                                  alignItems: "center",
                                  gap: 5,
                                }}
                              >
                                {isActive && (
                                  <Ionicons
                                    name="checkmark-circle"
                                    size={16}
                                    color={colors.primary}
                                    accessibilityLabel={t("uiActiveVehicle")}
                                  />
                                )}
                                <Text
                                  numberOfLines={1}
                                  style={{
                                    flex: 1,
                                    fontSize: 15,
                                    fontWeight: "700",
                                    color: colors.ink,
                                  }}
                                >
                                  {v.nickname ||
                                    v.registration_number ||
                                    v.model ||
                                    subtypeLabel(v.subtype)}
                                </Text>
                              </View>
                              {!!v.registration_number &&
                                v.registration_number !==
                                  (v.nickname ||
                                    v.registration_number ||
                                    v.model ||
                                    subtypeLabel(v.subtype)) && (
                                  <Text
                                    style={{
                                      fontSize: 12,
                                      color: colors.muted,
                                    }}
                                  >
                                    {v.registration_number}
                                  </Text>
                                )}
                              <Text
                                style={{ fontSize: 12, color: colors.muted }}
                              >
                                {subtypeLabel(v.subtype)}
                              </Text>
                              <View
                                style={{
                                  flexDirection: "row",
                                  flexWrap: "wrap",
                                  gap: 4,
                                }}
                              >
                                <Text
                                  style={{
                                    fontSize: 11,
                                    fontWeight: "600",
                                    color: colors.primary,
                                    backgroundColor: colors.background,
                                    paddingHorizontal: 7,
                                    paddingVertical: 4,
                                    borderRadius: 8,
                                  }}
                                >
                                  {t(v.role === "OWNER" ? "owner" : "pilot")} ·{" "}
                                  {t(
                                    v.meter_mode === "KM"
                                      ? "meterModeShortKm"
                                      : v.meter_mode === "HOURS"
                                        ? "meterModeShortHours"
                                        : "meterModeShortBoth",
                                  )}
                                </Text>
                                {v.archived_at && (
                                  <Text
                                    style={{
                                      fontSize: 11,
                                      color: colors.muted,
                                      paddingVertical: 4,
                                    }}
                                  >
                                    {t("archived")}
                                  </Text>
                                )}
                              </View>
                            </View>
                          </View>
                        </MotionPress>
                        {v.role === "OWNER" && !v.archived_at && (
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`${t("edit")}: ${v.nickname || v.registration_number || v.model || subtypeLabel(v.subtype)}`}
                            onPress={() =>
                              router.push({
                                pathname: "/garage/edit",
                                params: { id: v.id },
                              })
                            }
                            style={{
                              position: "absolute",
                              right: 8,
                              bottom: 6,
                              width: 44,
                              height: 44,
                              alignItems: "center",
                              justifyContent: "center",
                              borderRadius: 14,
                              backgroundColor: colors.background,
                            }}
                          >
                            <Ionicons
                              name="create-outline"
                              size={22}
                              color={colors.primary}
                            />
                          </Pressable>
                        )}
                      </View>
                    );
                  })}
                </View>
              </View>
            ))}
        </>
      )}
    </Screen>
  );
}
export function VehicleDetails() {
  const { development } = useSession();
  const user = useAccountId();
  const { id, add } = useLocalSearchParams<{ id: string; add?: string }>();
  const query = useVehicles();
  const vehicle = query.data?.find((v) => v.id === id);
  const qc = useQueryClient();
  const toast = useToast();
  const colors = useTheme();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const archive = async () => {
    setBusy(true);
    try {
      await archiveVehicle(id, !vehicle?.archived_at, development);
      await qc.invalidateQueries({ queryKey: [user, "vehicles"] });
      toast(t("saved"), "success");
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Screen compact title={t("details")} loading={query.isPending || busy}>
      {query.error ? (
        <ErrorState
          message={query.error.message}
          retry={() => void query.refetch()}
        />
      ) : vehicle ? (
        <>
          {vehicle.role === "OWNER" && (
            <View
              style={{
                flexDirection: "row",
                justifyContent: "flex-end",
                gap: 8,
              }}
            >
              {!vehicle.archived_at && (
                <>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t("edit")}
                    onPress={() =>
                      router.push({ pathname: "/garage/edit", params: { id } })
                    }
                    style={{
                      width: 48,
                      height: 48,
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: 14,
                      backgroundColor: colors.background,
                    }}
                  >
                    <Ionicons
                      name="create-outline"
                      size={22}
                      color={colors.primary}
                    />
                  </Pressable>
                </>
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t(
                  vehicle.archived_at ? "recover" : "archive",
                )}
                disabled={busy}
                onPress={() =>
                  ConfirmDialog(
                    t(vehicle.archived_at ? "recover" : "archive"),
                    t(
                      vehicle.archived_at
                        ? "recoverVehicleBody"
                        : "archiveVehicleBody",
                    ),
                    () => void archive(),
                  )
                }
                style={{
                  width: 48,
                  height: 48,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 14,
                  backgroundColor: colors.background,
                  opacity: busy ? 0.5 : 1,
                }}
              >
                <Ionicons
                  name={
                    vehicle.archived_at ? "refresh-outline" : "archive-outline"
                  }
                  size={22}
                  color={colors.primary}
                />
              </Pressable>
            </View>
          )}
          <VehicleHeader vehicleId={id} allowSwitch={false} />
          <Card style={{ padding: 16 }}>
            <InfoRows
              items={[
                {
                  label: t("registration"),
                  value: vehicle.registration_number || "—",
                },
                {
                  label: t("modelStep"),
                  value: `${vehicle.brand} ${vehicle.model}`.trim() || "—",
                },
                { label: t("timezone"), value: vehicle.timezone },
              ]}
            />
          </Card>
          {vehicle.archived_at && (
            <AppText muted>{t("archivedVehicleReadOnly")}</AppText>
          )}
          {vehicle.role === "OWNER" && (
            <VehicleMembersSection
              key={`${vehicle.id}:${add ?? ""}`}
              vehicle={vehicle}
              openGrant={add === "1"}
            />
          )}
        </>
      ) : (
        !query.isPending && <AppText>{t("denied")}</AppText>
      )}
      {error ? (
        <ErrorState message={error} retry={() => void archive()} />
      ) : null}
    </Screen>
  );
}
export function Home() {
  const query = useActiveVehicle();
  const { development } = useSession();
  const profile = useProfile();
  const user = useAccountId();
  const unread = useQuery({
    queryKey: [user, "notification-unread-count"],
    enabled: !!user && !development,
    queryFn: unreadNotificationCount,
    staleTime: 15_000,
  });
  const v = query.vehicle;
  const vehicleId = v?.id;
  const access = useVehicleAccess(v?.id);
  const dashboardAccess = usePermissions(v?.id);
  const now = useCurrentTime();
  const readings = useLatestReadings(v?.id);
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!user || !v || !permissionsAllowFuel(access.data) || development)
      return;
    const day = dateInZone(new Date(now), v.timezone);
    void queryClient.prefetchQuery({
      queryKey: [user, v.id, "recent-fuel", v.role, day],
      staleTime: 60_000,
      queryFn: async ({ signal }) => {
        const { loadRecentFuel } =
          await import("@/src/features/dashboard/useRecentFuel");
        return loadRecentFuel(user, v, false, now, signal);
      },
    });
  }, [queryClient, user, v, access.data, now, development]);
  useFocusEffect(
    useCallback(() => {
      if (user && vehicleId)
        void queryClient.invalidateQueries({
          queryKey: [user, vehicleId, "latest-observations"],
        });
    }, [queryClient, user, vehicleId]),
  );
  const colors = useTheme();
  const greetingHour = new Date(now).getHours();
  const greeting =
    greetingHour < 12
      ? t("uiGoodMorning")
      : greetingHour < 17
        ? t("uiGoodAfternoon")
        : t("uiGoodEvening");
  const greetingName = profile.data?.display_name.trim();
  const latestReadings = (["KM", "HOURS"] as const)
    .filter((kind) => v?.meter_mode === "BOTH" || v?.meter_mode === kind)
    .map((kind) => readings.data?.find((row) => row.reading_type === kind))
    .filter((reading) => reading !== undefined)
    .filter(
      (reading) =>
        v?.role !== "PILOT" ||
        isPilotHistoryVisible(reading.observed_at, v.timezone, now),
    );
  const overviewPending =
    query.isPending ||
    (!!v &&
      ((access.isPending && !access.error) ||
        (dashboardAccess.isPending && !dashboardAccess.error) ||
        (access.data?.metersRead === true &&
          readings.isPending &&
          !readings.error)));
  return (
    <Screen
      title={t("app")}
      loading={overviewPending}
      onRefresh={() =>
        void Promise.all([
          query.refetch(),
          queryClient.refetchQueries({
            queryKey: [user, vehicleId],
            type: "active",
          }),
        ])
      }
      refreshing={
        query.isRefetching ||
        access.isRefetching ||
        readings.isRefetching ||
        queryClient.isFetching({ queryKey: [user, vehicleId] }) > 0
      }
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          paddingVertical: 6,
        }}
      >
        <View
          accessible
          accessibilityLabel={
            greetingName ? `${greeting}, ${greetingName}` : greeting
          }
          style={{
            flex: 1,
            minWidth: 0,
            flexDirection: "row",
            alignItems: "center",
            gap: 5,
          }}
        >
          <Text
            style={{
              color: colors.ink,
              fontSize: 18,
              lineHeight: 26,
              fontWeight: "600",
            }}
          >
            {greetingName ? `${greeting}` : greeting}
          </Text>
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <Ionicons name="sunny" size={22} color="#F4A62A" />
          </View>
          {!!greetingName && (
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={{
                color: colors.ink,
                fontSize: 18,
                lineHeight: 26,
                fontWeight: "600",
                flexShrink: 1,
              }}
            >
              {greetingName}
            </Text>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            (unread.data ?? 0) > 0
              ? `${t("notifications.center")}: ${unread.data} ${t("notifications.unreadCount")}`
              : t("notifications.center")
          }
          onPress={() => router.push("/notifications")}
          style={{
            width: 48,
            height: 48,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 24,
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.line,
          }}
        >
          <Ionicons name="notifications-outline" size={21} color={colors.ink} />
          {(unread.data ?? 0) > 0 ? (
            <View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={{
                position: "absolute",
                top: 1,
                right: 1,
                minWidth: 18,
                height: 18,
                borderRadius: 9,
                backgroundColor: colors.primary,
                alignItems: "center",
                justifyContent: "center",
                paddingHorizontal: 3,
              }}
            >
              <Text
                style={{ color: "#FFFFFF", fontSize: 10, fontWeight: "700" }}
              >
                {unread.data}
              </Text>
            </View>
          ) : null}
        </Pressable>
      </View>
      {query.error ? (
        <ErrorState
          message={query.error.message}
          retry={() => void query.refetch()}
        />
      ) : overviewPending ? (
        <OverviewSkeleton kind="home" pilot={v?.role === "PILOT"} />
      ) : v ? (
        <>
          <SectionHeading
            title={t("home")}
            action={t("garage")}
            onAction={() => router.push("/garage")}
          />
          <VehicleHeader hero />
          {access.error ? (
            <ErrorState
              message={access.error.message}
              retry={() => void access.refetch()}
            />
          ) : access.isPending ? (
            <PageSkeleton shape="reading" />
          ) : (
            access.data?.metersRead && (
              <>
                <SectionHeading
                  title={t("uiLatestReadings")}
                  action={r("history")}
                  onAction={() => router.push("/meters/history")}
                />
                {readings.error ? (
                  <ErrorState
                    message={readings.error.message}
                    retry={() => void readings.refetch()}
                  />
                ) : latestReadings.length ? (
                  <Card style={{ padding: 0, gap: 0, overflow: "hidden" }}>
                    {latestReadings.map((reading, index) => (
                      <View
                        key={reading.id}
                        style={{
                          flexDirection: "row",
                          flexWrap: "nowrap",
                          alignItems: "center",
                          justifyContent: "space-between",
                          columnGap: 12,
                          rowGap: 4,
                          paddingHorizontal: 14,
                          paddingVertical: 10,
                          borderTopWidth: index === 0 ? 0 : 1,
                          borderTopColor: colors.line,
                        }}
                      >
                        <Text
                          numberOfLines={1}
                          accessibilityLabel={`${t(reading.reading_type)}: ${formatNumber(reading.value, { maximumFractionDigits: 3 })}`}
                          style={{
                            color: colors.ink,
                            fontSize: 20,
                            fontWeight: "800",
                            flexShrink: 1,
                          }}
                        >
                          {formatNumber(reading.value, {
                            maximumFractionDigits: 3,
                          })}
                          <Text
                            style={{
                              color: colors.muted,
                              fontSize: 13,
                              fontWeight: "600",
                            }}
                          >
                            {" "}
                            {t(
                              reading.reading_type === "KM"
                                ? "unitKmShort"
                                : "unitHoursShort",
                            )}
                          </Text>
                        </Text>
                        <Timestamp
                          value={reading.observed_at}
                          timezone={v.timezone}
                          compact
                        />
                      </View>
                    ))}
                  </Card>
                ) : readings.isPending ? (
                  <PageSkeleton shape="reading" />
                ) : (
                  <EmptyState
                    kind="meters"
                    title={t("emptyMetersTitle")}
                    body={t("emptyMeterReadOnlyBody")}
                  />
                )}
              </>
            )
          )}
          <Dashboard />
        </>
      ) : (
        !query.isPending && (
          <EmptyState
            title={t("empty")}
            body={t("emptyBody")}
            action={
              <AppButton
                label={t("add")}
                onPress={() => router.push("/garage/add")}
              />
            }
          />
        )
      )}
    </Screen>
  );
}
export function Upcoming({ kind }: { kind: "fuel" | "expenses" }) {
  return (
    <Screen title={t(kind)}>
      <VehicleHeader />
      <EmptyState kind={kind} title={t("upcoming")} body={t("stage2")} />
    </Screen>
  );
}
