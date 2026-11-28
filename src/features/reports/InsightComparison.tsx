import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQueries } from "@tanstack/react-query";
import { useQuery } from "@/src/lib/query";
import { AppText, Card, ErrorState, Screen } from "@/src/components/ui";
import { PageSkeleton } from "@/src/components/ui/PageSkeleton";
import { FilterChips } from "@/src/components/ui/FilterChips";
import { useVehicles } from "@/src/features/garage/hooks";
import { useAccountId, useSession } from "@/src/features/auth/session";
import { access } from "@/src/features/records/api";
import type { Kind } from "@/src/features/records/schema";
import { useTheme } from "@/src/lib/theme";
import { t } from "@/src/lib/i18n";
import { insightMoneyIn } from "@/src/utils/money";
import type { CurrencyCode } from "@/src/utils/currency";
import {
  aggregateAmounts,
  analyticsBucketForRange,
  boundsForRange,
  compareValues,
  localToday,
  previousBounds,
  type InsightRange,
} from "./analytics";
import { InsightFilters } from "./InsightFilters";
import {
  fetchInsightCreators,
  fetchScopedInsightAggregate,
} from "./analyticsApi";

const ranges: InsightRange[] = [
  "today",
  "yesterday",
  "last7",
  "last30",
  "week",
  "lastWeek",
  "month",
  "lastMonth",
  "quarter",
  "last3Months",
  "last6Months",
  "year",
  "lastYear",
  "all",
  "custom",
];
type RecordFilter = "all" | "fuel" | "expenses";

export function InsightComparison() {
  const params = useLocalSearchParams<{
    range?: string;
    customStart?: string;
    customEnd?: string;
    vehicleIds?: string;
    creatorId?: string;
  }>();
  const router = useRouter();
  const theme = useTheme();
  const user = useAccountId();
  const { development } = useSession();
  const vehicles = useVehicles();
  const [manualSelectedIds, setManualSelectedIds] = useState<string[] | null>(
    null,
  );
  const [recordFilter, setRecordFilter] = useState<RecordFilter>("all");
  const requestedCreatorId =
    typeof params.creatorId === "string" ? params.creatorId : null;
  const range = (
    ranges.includes(params.range as InsightRange) ? params.range : "month"
  ) as InsightRange;
  const customBounds =
    range === "custom" && params.customStart && params.customEnd
      ? { start: params.customStart, end: params.customEnd }
      : null;

  const accessQueries = useQueries({
    queries: (vehicles.data ?? []).map((vehicle) => ({
      queryKey: [user, vehicle.id, "permissions"],
      enabled: !!user,
      staleTime: 15_000,
      gcTime: 60_000,
      queryFn: () => access(vehicle.id, development),
    })),
  });
  const eligibleIds = (vehicles.data ?? [])
    .filter((_, index) => accessQueries[index]?.data?.["reports.read"] === true)
    .map((vehicle) => vehicle.id);
  const defaultSelection = useMemo(() => {
    const fromRoute = (params.vehicleIds ?? "").split(",").filter(Boolean);
    const validRoute = fromRoute.filter((id) => eligibleIds.includes(id));
    return (validRoute.length ? validRoute : eligibleIds).slice(0, 5);
  }, [eligibleIds, params.vehicleIds]);
  const selectedIds = manualSelectedIds ?? defaultSelection;
  const selectedVehicles = (vehicles.data ?? []).filter((vehicle) =>
    selectedIds.includes(vehicle.id),
  );
  const selectedPermissions = selectedVehicles.map((vehicle) => ({
    vehicle,
    permissions:
      accessQueries[
        (vehicles.data ?? []).findIndex((item) => item.id === vehicle.id)
      ]?.data,
  }));
  const permissionsReady = selectedPermissions.every(
    (item) => item.permissions !== undefined,
  );
  const allCanReadReports = selectedPermissions.every(
    (item) => item.permissions?.["reports.read"] === true,
  );
  const ownersOnly =
    selectedPermissions.length >= 2 &&
    selectedPermissions.every((item) => item.permissions?.owner === true);
  const creatorId = ownersOnly ? requestedCreatorId : null;
  const neededKind: Kind | null = recordFilter === "all" ? null : recordFilter;
  const permissionKey = recordFilter === "fuel" ? "fuel.read" : "expenses.read";
  const allCanReadSelectedRecords = selectedPermissions.every((item) => {
    const permissions = item.permissions;
    if (!permissions?.["reports.read"]) return false;
    if (neededKind) return permissions[permissionKey] === true;
    return (
      permissions["fuel.read"] === true && permissions["expenses.read"] === true
    );
  });
  const creatorQuery = useQuery({
    queryKey: [user, selectedIds.slice().sort(), "insights-creators"],
    enabled: !!user && selectedIds.length >= 2 && ownersOnly && !development,
    staleTime: 5 * 60_000,
    gcTime: 15 * 60_000,
    queryFn: ({ signal }) =>
      fetchInsightCreators(user!, selectedIds, development, signal),
  });
  const timezone = selectedVehicles[0]?.timezone ?? "Asia/Kolkata";
  const today = localToday(timezone);
  const bounds = boundsForRange(range, today, customBounds ?? undefined);
  const before = previousBounds(bounds, today, range);
  const bucket = analyticsBucketForRange(range, customBounds ?? undefined);
  const periods = [bounds, before];
  const comparisonQueries = useQueries({
    queries: periods.map((period, index) => ({
      queryKey: [
        user,
        selectedIds.slice().sort(),
        "insights-comparison",
        range,
        period.start,
        period.end,
        bucket,
        recordFilter,
        creatorId,
        index,
      ],
      enabled:
        !!user &&
        selectedIds.length >= 2 &&
        selectedIds.length <= 5 &&
        permissionsReady &&
        allCanReadReports &&
        allCanReadSelectedRecords &&
        (index === 0 || range !== "all"),
      staleTime: 2 * 60_000,
      gcTime: 15 * 60_000,
      queryFn: ({ signal }) =>
        fetchScopedInsightAggregate({
          user: user!,
          vehicles: selectedIds,
          development,
          start: period.start,
          end: period.end,
          bucket,
          timeZones: Object.fromEntries(
            selectedPermissions.map((item) => [
              item.vehicle.id,
              item.vehicle.timezone,
            ]),
          ),
          recordType: neededKind,
          creator: creatorId,
          signal,
        }),
    })),
  });
  const current = useMemo(
    () => comparisonQueries[0]?.data ?? [],
    [comparisonQueries],
  );
  const previous = useMemo(
    () => comparisonQueries[1]?.data ?? [],
    [comparisonQueries],
  );
  const currencies = [
    ...new Set(current.map((row) => row.currency_code)),
  ].sort();
  const viewGroups = useMemo(
    () =>
      currencies.flatMap((currency) => {
        const vehiclesForCurrency = selectedVehicles.map((vehicle) => {
          const vehicleRows = current.filter(
            (row) =>
              row.vehicle_id === vehicle.id && row.currency_code === currency,
          );
          const currentSpend = aggregateAmounts(vehicleRows, currency);
          const oldRows = previous.filter(
            (row) =>
              row.vehicle_id === vehicle.id && row.currency_code === currency,
          );
          const previousSpend = aggregateAmounts(oldRows, currency);
          const count = vehicleRows.reduce(
            (sum, row) => sum + row.record_count,
            0,
          );
          return {
            vehicle,
            currentSpend,
            previousSpend,
            count,
            comparison: compareValues(currentSpend, previousSpend),
          };
        });
        if (!vehiclesForCurrency.some((item) => item.count > 0)) return [];
        return [{ currency, vehicles: vehiclesForCurrency }];
      }),
    [currencies, current, previous, selectedVehicles],
  );
  const queryError =
    vehicles.error ??
    accessQueries.find((query) => query.error)?.error ??
    comparisonQueries.find(
      (query, index) => (index === 0 || range !== "all") && query.error,
    )?.error;
  const loading =
    vehicles.isPending ||
    accessQueries.some((query) => query.isPending) ||
    comparisonQueries.some(
      (query, index) =>
        selectedIds.length >= 2 &&
        (index === 0 || range !== "all") &&
        query.isPending,
    );

  const toggleVehicle = (id: string) => {
    setManualSelectedIds((currentIds) => {
      const selection = currentIds ?? selectedIds;
      if (selection.includes(id))
        return selection.filter((item) => item !== id);
      if (selection.length >= 5) return selection;
      return [...selection, id];
    });
  };
  const retry = () =>
    void Promise.all([
      vehicles.refetch(),
      ...accessQueries.map((query) => query.refetch()),
      ...comparisonQueries.map((query) => query.refetch()),
    ]);

  return (
    <Screen
      title={t("insightsVehicleComparison")}
      compact
      loading={loading && !queryError}
      onRefresh={retry}
      refreshing={comparisonQueries.some((query) => query.isRefetching)}
    >
      {queryError ? (
        <ErrorState message={t("insightsLoadError")} retry={retry} />
      ) : loading ? (
        <PageSkeleton shape="dashboard" />
      ) : (
        <>
          <AppText muted>{t("insightsComparisonPrompt")}</AppText>
          <Card style={{ padding: 14, gap: 6 }}>
            <AppText muted>{t("insightsChooseVehicles")}</AppText>
            {(vehicles.data ?? []).map((vehicle) => {
              const index = (vehicles.data ?? []).findIndex(
                (item) => item.id === vehicle.id,
              );
              const permissions = accessQueries[index]?.data;
              const permitted = permissions?.["reports.read"] === true;
              const selected = selectedIds.includes(vehicle.id);
              return (
                <Pressable
                  key={vehicle.id}
                  accessibilityRole="checkbox"
                  accessibilityState={{
                    checked: selected,
                    disabled: !permitted,
                  }}
                  disabled={
                    (!permitted && !selected) ||
                    (!selected && selectedIds.length >= 5)
                  }
                  onPress={() => toggleVehicle(vehicle.id)}
                  style={{
                    minHeight: 56,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: theme.line,
                    opacity: permitted ? 1 : 0.5,
                  }}
                >
                  <View
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      borderWidth: 2,
                      borderColor: selected ? theme.primary : theme.line,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: selected ? theme.primary : theme.surface,
                    }}
                  >
                    <Text
                      style={{ color: theme.background, fontWeight: "700" }}
                    >
                      {selected ? "✓" : ""}
                    </Text>
                  </View>
                  <Text
                    style={{
                      flex: 1,
                      color: theme.ink,
                      fontSize: 16,
                      textAlignVertical: "center",
                    }}
                  >
                    {vehicle.nickname ||
                      vehicle.model ||
                      t("reportSelectedVehicle")}
                  </Text>
                  <Text style={{ color: theme.muted, fontSize: 14 }}>
                    {vehicle.default_currency_code}
                  </Text>
                </Pressable>
              );
            })}
            <AppText muted>{t("insightsComparisonLimit")}</AppText>
          </Card>
          <InsightFilters
            value={range}
            customBounds={customBounds}
            latestDate={today}
            onChange={(next, dates) =>
              router.setParams({
                range: next,
                customStart: dates?.start ?? "",
                customEnd: dates?.end ?? "",
                vehicleIds: selectedIds.join(","),
              })
            }
          />
          <FilterChips
            items={[
              { id: "all", label: t("insightsAllRecords") },
              { id: "fuel", label: t("insightsFuelCharging") },
              { id: "expenses", label: t("insightsExpenseRecords") },
            ]}
            value={recordFilter}
            onChange={(value) => setRecordFilter(value as RecordFilter)}
          />
          {ownersOnly && creatorQuery.data?.length ? (
            <Card style={{ padding: 14, gap: 8 }}>
              <AppText muted>{t("insightsFilterCreator")}</AppText>
              <FilterChips
                items={[
                  { id: "all", label: t("insightsAllCreators") },
                  ...creatorQuery.data.map((creator) => ({
                    id: creator.id,
                    label: creator.name,
                  })),
                ]}
                value={creatorId ?? "all"}
                onChange={(value) =>
                  router.setParams({ creatorId: value === "all" ? "" : value })
                }
              />
            </Card>
          ) : null}
          {selectedIds.length < 2 ? (
            <AppText muted>{t("insightsSelectTwoVehicles")}</AppText>
          ) : !allCanReadSelectedRecords ? (
            <AppText muted>{t("insightsComparisonPermissionGap")}</AppText>
          ) : !current.length ? (
            <AppText muted>{t("insightsEmptyRange")}</AppText>
          ) : (
            viewGroups.map((group) => {
              const max = Math.max(
                1,
                ...group.vehicles.map((item) => item.currentSpend),
              );
              return (
                <Card key={group.currency} style={{ padding: 16, gap: 12 }}>
                  <AppText large>
                    {t("insightsComparisonCurrency").replace(
                      "{currency}",
                      group.currency,
                    )}
                  </AppText>
                  {group.vehicles.map(
                    ({
                      vehicle,
                      currentSpend,
                      previousSpend,
                      count,
                      comparison,
                    }) => {
                      const width =
                        currentSpend > 0
                          ? Math.max(2, (currentSpend / max) * 100)
                          : 0;
                      return (
                        <View key={vehicle.id} style={{ gap: 7 }}>
                          <View
                            style={{
                              flexDirection: "row",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: 10,
                            }}
                          >
                            <View style={{ flex: 1, justifyContent: "center" }}>
                              <AppText>
                                {vehicle.nickname ||
                                  vehicle.model ||
                                  t("reportSelectedVehicle")}
                              </AppText>
                            </View>
                            <Text
                              numberOfLines={1}
                              adjustsFontSizeToFit
                              style={{
                                color: theme.ink,
                                fontSize: 16,
                                fontWeight: "700",
                                flexShrink: 1,
                                textAlignVertical: "center",
                              }}
                            >
                              {insightMoneyIn(
                                currentSpend,
                                group.currency as CurrencyCode,
                              )}
                            </Text>
                          </View>
                          <View
                            accessibilityRole="progressbar"
                            accessibilityValue={{
                              now: Math.round(width),
                              min: 0,
                              max: 100,
                            }}
                            style={{
                              height: 12,
                              borderRadius: 8,
                              backgroundColor: theme.surface,
                              overflow: "hidden",
                            }}
                          >
                            <View
                              style={{
                                width: `${width}%`,
                                height: "100%",
                                backgroundColor: theme.primary,
                                borderRadius: 8,
                              }}
                            />
                          </View>
                          <AppText muted>
                            {t("insightsComparisonEntries").replace(
                              "{count}",
                              String(count),
                            )}
                            {range === "all"
                              ? ""
                              : ` · ${t("insightsPreviousPeriod").replace("{value}", insightMoneyIn(previousSpend, group.currency as CurrencyCode))}`}
                            {comparison.percentage === null || range === "all"
                              ? ""
                              : ` · ${comparison.percentage > 0 ? "+" : ""}${comparison.percentage.toFixed(1)}%`}
                          </AppText>
                        </View>
                      );
                    },
                  )}
                </Card>
              );
            })
          )}
        </>
      )}
    </Screen>
  );
}
