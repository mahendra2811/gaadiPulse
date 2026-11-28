import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQueries } from "@tanstack/react-query";
import { Circle, Line, Polyline, Rect, Svg } from "react-native-svg";
import { AppText, Card, ErrorState, Screen } from "@/src/components/ui";
import { FilterChips } from "@/src/components/ui/FilterChips";
import { PageSkeleton } from "@/src/components/ui/PageSkeleton";
import { useVehicles } from "@/src/features/garage/hooks";
import { useAccountId, useSession } from "@/src/features/auth/session";
import { usePermissions } from "@/src/features/records/hooks";
import { readPermission } from "@/src/features/records/api";
import { useTheme } from "@/src/lib/theme";
import { t } from "@/src/lib/i18n";
import { moneyIn } from "@/src/utils/money";
import type { CurrencyCode } from "@/src/utils/currency";
import { recordCopy, r } from "@/src/features/records/copy";
import { fetchInsightAggregate } from "./analyticsApi";
import { InsightFilters } from "./InsightFilters";
import {
  aggregateAmounts,
  analyticsBucketForRange,
  boundsForRange,
  compareValues,
  hasPendingInsightQuery,
  localToday,
  previousBounds,
  sumMinorUnits,
  type InsightRange,
} from "./analytics";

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

export function InsightDetail({ mode }: { mode: "chart" | "section" }) {
  const params = useLocalSearchParams<{
    metric?: string;
    section?: string;
    vehicleId?: string;
    range?: string;
    customStart?: string;
    customEnd?: string;
  }>();
  const router = useRouter();
  const theme = useTheme();
  const user = useAccountId();
  const { development } = useSession();
  const vehicles = useVehicles();
  const vehicleId =
    typeof params.vehicleId === "string" ? params.vehicleId : "";
  const vehicle = vehicles.data?.find((item) => item.id === vehicleId);
  const access = usePermissions(vehicleId || undefined);
  const range = (
    ranges.includes(params.range as InsightRange) ? params.range : "month"
  ) as InsightRange;
  const [selectedBucket, setSelectedBucket] = useState<string | null>(null);
  const [currencySelection, setCurrencySelection] = useState<string | null>(
    null,
  );
  const today = vehicle ? localToday(vehicle.timezone) : "";
  const customBounds =
    range === "custom" && params.customStart && params.customEnd
      ? { start: params.customStart, end: params.customEnd }
      : null;
  const bounds = boundsForRange(range, today, customBounds ?? undefined);
  const previous = previousBounds(bounds, today, range);
  const bucket = analyticsBucketForRange(range, customBounds ?? undefined);
  const kind =
    params.section === "expenses" || params.metric === "categories"
      ? "expenses"
      : "fuel";
  const supportedDetail =
    mode === "chart"
      ? params.metric === "spend" || params.metric === "categories"
      : params.section === "fuel" || params.section === "expenses";
  const permission = kind === "fuel" ? "fuel" : "expenses";
  const allowed =
    access.data?.["reports.read"] === true &&
    access.data?.[readPermission(permission)] === true;
  const queries = useQueries({
    queries: [bounds, previous].map((period, index) => ({
      queryKey: [
        user,
        vehicleId,
        "insights-aggregate",
        range,
        period.start,
        period.end,
        bucket,
        index,
      ],
      enabled:
        !!user &&
        !!vehicle &&
        allowed &&
        supportedDetail &&
        (index === 0 || range !== "all"),
      staleTime: 2 * 60_000,
      gcTime: 15 * 60_000,
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        fetchInsightAggregate({
          user: user!,
          vehicle: vehicleId,
          development,
          start: period.start,
          end: period.end,
          bucket,
          timeZone: vehicle!.timezone,
          signal,
        }),
    })),
  });
  const rawRows = queries[0]?.data;
  const rawPreviousRows = queries[1]?.data;
  const rows = useMemo(
    () => (rawRows ?? []).filter((row) => row.record_type === kind),
    [kind, rawRows],
  );
  const prevRows = useMemo(
    () => (rawPreviousRows ?? []).filter((row) => row.record_type === kind),
    [kind, rawPreviousRows],
  );
  const defaultCurrency = vehicle?.default_currency_code ?? "INR";
  const currencies = [...new Set(rows.map((row) => row.currency_code))];
  const currency = (
    currencySelection && currencies.includes(currencySelection)
      ? currencySelection
      : currencies.includes(defaultCurrency)
        ? defaultCurrency
        : (currencies[0] ?? defaultCurrency)
  ) as CurrencyCode;
  const chartSeries = useMemo(() => {
    const grouped = new Map<string, bigint>();
    for (const row of rows.filter(
      (entry) => entry.currency_code === currency,
    )) {
      const key = kind === "expenses" ? (row.category ?? "OTHER") : row.bucket;
      grouped.set(key, (grouped.get(key) ?? 0n) + BigInt(row.amount_minor));
    }
    return [...grouped.entries()]
      .map(([key, value]) => [key, sumMinorUnits([value.toString()])] as const)
      .sort(([a], [b]) => a.localeCompare(b));
  }, [currency, kind, rows]);
  const selectedRows = selectedBucket
    ? rows.filter(
        (row) =>
          (kind === "expenses" ? row.category : row.bucket) === selectedBucket,
      )
    : rows;
  const total = aggregateAmounts(selectedRows, currency);
  const prevTotal = aggregateAmounts(prevRows, currency);
  const comparison = selectedBucket ? null : compareValues(total, prevTotal);
  const recordCount = selectedRows
    .filter((row) => row.currency_code === currency)
    .reduce((sum, row) => sum + row.record_count, 0);
  const quantityByUnit = useMemo(() => {
    const units = new Map<string, { amount: bigint; quantity: number }>();
    for (const row of selectedRows) {
      if (row.currency_code !== currency || !row.quantity_unit) continue;
      const existing = units.get(row.quantity_unit) ?? {
        amount: 0n,
        quantity: 0,
      };
      existing.amount += BigInt(row.amount_minor);
      existing.quantity += Number(row.quantity ?? 0);
      units.set(row.quantity_unit, existing);
    }
    return [...units.entries()].map(([unit, data]) => ({
      unit,
      quantity: data.quantity,
      weightedMinorPerUnit:
        data.quantity > 0
          ? sumMinorUnits([data.amount.toString()]) / data.quantity
          : null,
    }));
  }, [currency, selectedRows]);
  const queryLoading = hasPendingInsightQuery(
    range,
    queries.map((query) => query.isPending),
    !!user && !!vehicle && allowed && supportedDetail,
  );
  const loading = vehicles.isPending || access.isPending || queryLoading;
  const error =
    vehicles.error ||
    access.error ||
    queries.find(
      (query, index) => (index === 0 || range !== "all") && query.error,
    )?.error;
  const title =
    mode === "chart"
      ? params.metric === "categories"
        ? t("reportExpenseCategories")
        : t("reportRecordedSpend")
      : params.section === "fuel"
        ? t("insightsFuelCharging")
        : params.section === "expenses"
          ? t("reportExpenseCategories")
          : params.section === "mileage"
            ? t("reportFuelEfficiency")
            : params.section === "usage"
              ? t("reportMeasuredDistance")
              : t("insightsTitle");
  const max = Math.max(0, ...chartSeries.map(([, value]) => value));
  const chartWidth = Math.max(310, chartSeries.length * 54);
  const points = chartSeries
    .map(
      ([, value], index) =>
        `${index * 54 + 25},${180 - (max > 0 ? (value / max) * 135 : 0)}`,
    )
    .join(" ");

  return (
    <Screen
      title={title}
      compact
      loading={queries.some((query) => query.isFetching && !query.data)}
      onRefresh={() =>
        void Promise.all([
          access.refetch(),
          ...queries
            .filter((_, index) => index === 0 || range !== "all")
            .map((query) => query.refetch()),
        ])
      }
      refreshing={queries.some(
        (query, index) =>
          (index === 0 || range !== "all") && query.isRefetching,
      )}
    >
      {error ? (
        <ErrorState
          message={t("insightsLoadError")}
          retry={() =>
            void Promise.all([
              vehicles.refetch(),
              access.refetch(),
              ...queries
                .filter((_, index) => index === 0 || range !== "all")
                .map((query) => query.refetch()),
            ])
          }
        />
      ) : loading ? (
        <PageSkeleton shape="dashboard" />
      ) : !vehicle || !vehicles.data?.some((item) => item.id === vehicleId) ? (
        <AppText muted>{t("insightsNoReportAccess")}</AppText>
      ) : !supportedDetail ? (
        <AppText muted>{t("insightsSectionUnavailable")}</AppText>
      ) : !allowed ? (
        <AppText muted>{t("insightsNoRecordsAccess")}</AppText>
      ) : (
        <>
          <AppText muted>
            {vehicle.nickname || vehicle.model || t("reportSelectedVehicle")}
          </AppText>
          {currencies.length > 1 ? (
            <FilterChips
              items={currencies.map((code) => ({ id: code, label: code }))}
              value={currency}
              onChange={(value) => {
                setCurrencySelection(value);
                setSelectedBucket(null);
              }}
            />
          ) : null}
          <InsightFilters
            value={range}
            customBounds={customBounds}
            latestDate={today}
            onChange={(next, dates) => {
              setSelectedBucket(null);
              router.setParams({
                range: next,
                customStart: dates?.start ?? "",
                customEnd: dates?.end ?? "",
              });
            }}
          />
          <Card style={{ padding: 16, gap: 4 }}>
            <AppText muted>{t("insightsSelectedTotal")}</AppText>
            <AppText large>{moneyIn(total, currency)}</AppText>
            {selectedBucket ? (
              <AppText muted>{t("insightsPointSelected")}</AppText>
            ) : (
              <>
                <AppText muted>
                  {t("insightsPreviousPeriod").replace(
                    "{value}",
                    moneyIn(prevTotal, currency),
                  )}
                </AppText>
                {comparison?.percentage !== null &&
                comparison?.percentage !== undefined ? (
                  <AppText muted>
                    {t("insightsComparisonPercent").replace(
                      "{percent}",
                      `${comparison.percentage > 0 ? "+" : ""}${comparison.percentage.toFixed(1)}`,
                    )}
                  </AppText>
                ) : (
                  <AppText muted>{t("insightsNoPreviousComparison")}</AppText>
                )}
              </>
            )}
          </Card>
          {kind === "fuel" ? (
            <Card style={{ padding: 14, gap: 8 }}>
              <AppText large>{t("insightsFuelPurchaseDetails")}</AppText>
              <AppText muted>
                {t("insightsFuelEntryCount").replace(
                  "{count}",
                  String(recordCount),
                )}
              </AppText>
              {quantityByUnit.length ? (
                quantityByUnit.map((item) => (
                  <View
                    key={item.unit}
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      gap: 8,
                    }}
                  >
                    <Text style={{ color: theme.ink, flex: 1 }}>
                      {item.quantity.toLocaleString(undefined, {
                        maximumFractionDigits: 2,
                      })}{" "}
                      {item.unit}
                    </Text>
                    <Text style={{ color: theme.ink }}>
                      {item.weightedMinorPerUnit === null
                        ? "—"
                        : `${moneyIn(item.weightedMinorPerUnit, currency)} / ${item.unit}`}
                    </Text>
                  </View>
                ))
              ) : (
                <AppText muted>{t("insightsEmptyRange")}</AppText>
              )}
            </Card>
          ) : (
            <Card style={{ padding: 14, gap: 8 }}>
              <AppText large>{t("reportExpenseCategories")}</AppText>
              {chartSeries.map(([category, value]) => (
                <View
                  key={category}
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <Text style={{ color: theme.ink, flex: 1 }}>
                    {r(category as keyof typeof recordCopy) || category}
                  </Text>
                  <Text style={{ color: theme.ink }}>
                    {moneyIn(value, currency)}
                  </Text>
                </View>
              ))}
            </Card>
          )}
          <Card style={{ padding: 14, gap: 12 }}>
            <AppText>{title}</AppText>
            {chartSeries.length ? (
              <ScrollView horizontal showsHorizontalScrollIndicator>
                <Svg width={chartWidth} height={220} accessibilityLabel={title}>
                  <Line
                    x1="0"
                    y1="180"
                    x2={chartWidth}
                    y2="180"
                    stroke={theme.line}
                  />
                  {kind === "expenses" ? (
                    chartSeries.map(([key, value], index) => {
                      const height =
                        max > 0 ? Math.max(3, (value / max) * 135) : 3;
                      return (
                        <Rect
                          key={key}
                          x={index * 54 + 12}
                          y={180 - height}
                          width="28"
                          height={height}
                          rx="6"
                          fill={index % 2 ? "#F0A648" : theme.primary}
                          onPress={() => setSelectedBucket(key)}
                        />
                      );
                    })
                  ) : (
                    <>
                      <Polyline
                        points={points}
                        fill="none"
                        stroke={theme.primary}
                        strokeWidth={4}
                      />
                      {chartSeries.map(([key, value], index) => (
                        <Circle
                          key={key}
                          cx={index * 54 + 25}
                          cy={180 - (max > 0 ? (value / max) * 135 : 0)}
                          r={selectedBucket === key ? 8 : 5}
                          fill={theme.primary}
                          onPress={() => setSelectedBucket(key)}
                        />
                      ))}
                    </>
                  )}
                </Svg>
              </ScrollView>
            ) : (
              <AppText muted>{t("insightsEmptyRange")}</AppText>
            )}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}
            >
              {chartSeries.map(([key], index) => (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityState={{ selected: selectedBucket === key }}
                  onPress={() =>
                    setSelectedBucket(selectedBucket === key ? null : key)
                  }
                  style={{
                    minHeight: 48,
                    justifyContent: "center",
                    paddingHorizontal: 10,
                    borderRadius: 12,
                    backgroundColor:
                      selectedBucket === key ? theme.primary : theme.surface,
                  }}
                >
                  <Text
                    style={{
                      color:
                        selectedBucket === key ? theme.background : theme.ink,
                      fontSize: 13,
                    }}
                  >
                    {kind === "expenses"
                      ? r(key as keyof typeof recordCopy) || key
                      : key}{" "}
                    · {moneyIn(chartSeries[index][1], currency)}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </Card>
          <Card style={{ padding: 14, gap: 10 }}>
            <AppText large>{t("insightsDataTable")}</AppText>
            {selectedRows.length ? (
              selectedRows
                .filter((row) => row.currency_code === currency)
                .slice(0, 100)
                .map((row, index) => (
                  <View
                    key={`${row.bucket}-${row.record_type}-${row.category}-${index}`}
                    accessible
                    accessibilityLabel={`${row.bucket} ${row.category ?? ""}, ${moneyIn(Number(row.amount_minor), currency)}, ${row.record_count}`}
                    style={{
                      minHeight: 50,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                      borderBottomWidth: 1,
                      borderBottomColor: theme.line,
                    }}
                  >
                    <Text style={{ color: theme.ink, flex: 1 }}>
                      {row.category
                        ? `${r(row.category as keyof typeof recordCopy) || row.category} · `
                        : ""}
                      {row.bucket} · {row.record_count}
                    </Text>
                    <Text style={{ color: theme.ink, fontWeight: "700" }}>
                      {moneyIn(Number(row.amount_minor), currency)}
                    </Text>
                  </View>
                ))
            ) : (
              <AppText muted>{t("insightsEmptyRange")}</AppText>
            )}
            {selectedBucket ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => setSelectedBucket(null)}
                style={{ minHeight: 48, justifyContent: "center" }}
              >
                <Text style={{ color: theme.primary, fontWeight: "700" }}>
                  {t("insightsClearSelection")}
                </Text>
              </Pressable>
            ) : null}
          </Card>
        </>
      )}
    </Screen>
  );
}
