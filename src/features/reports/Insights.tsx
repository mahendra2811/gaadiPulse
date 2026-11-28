import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useQueries } from "@tanstack/react-query";
import { useQuery } from "@/src/lib/query";
import { useRouter } from "expo-router";
import { Line, Rect, Svg } from "react-native-svg";
import { AppText, Card, ErrorState, Screen } from "@/src/components/ui";
import { ColorIcon, SectionHeading } from "@/src/components/ui/premium";
import { PageSkeleton } from "@/src/components/ui/PageSkeleton";
import { VehicleHeader } from "@/src/components/navigation/VehicleHeader";
import { FilterChips } from "@/src/components/ui/FilterChips";
import { useActiveVehicle, useVehicles } from "@/src/features/garage/hooks";
import { useSession, useAccountId } from "@/src/features/auth/session";
import { readPermission } from "@/src/features/records/api";
import { usePermissions } from "@/src/features/records/hooks";
import { formatDate, t } from "@/src/lib/i18n";
import { useTheme } from "@/src/lib/theme";
import { insightMoneyIn } from "@/src/utils/money";
import { r } from "@/src/features/records/copy";
import {
  aggregateAmounts,
  analyticsBucketForRange,
  boundsForRange,
  compareValues,
  localToday,
  previousBounds,
  sumMinorUnits,
  type InsightAggregateRow,
  type InsightRange,
} from "./analytics";
import {
  fetchDocumentInsightSummary,
  fetchScopedInsightAggregate,
} from "./analyticsApi";
import { InsightFilters } from "./InsightFilters";
import { InsightHeading, InsightMoneyValue } from "./InsightMoneyValue";

function ChartPreview({
  title,
  rows,
  currency,
  color,
  onOpen,
  type,
}: {
  title: string;
  rows: InsightAggregateRow[];
  currency: string;
  color: string;
  onOpen: () => void;
  type: "spend" | "category" | "price";
}) {
  const theme = useTheme();
  const totals = useMemo(() => {
    const values = new Map<string, bigint>();
    const selectedPriceUnit =
      type === "price"
        ? rows.find((row) => row.quantity_unit)?.quantity_unit
        : null;
    rows
      .filter(
        (row) =>
          row.currency_code === currency &&
          (type !== "category" || row.record_type === "expenses") &&
          (type !== "price" || row.quantity_unit === selectedPriceUnit),
      )
      .forEach((row) => {
        if (type === "price") {
          if (
            !row.quantity_unit ||
            row.unit_price_minor === null ||
            !Number.isFinite(Number(row.unit_price_minor))
          )
            return;
          const key = row.bucket;
          values.set(
            key,
            (values.get(key) ?? 0n) +
              BigInt(Math.round(Number(row.unit_price_minor))),
          );
          return;
        }
        const key =
          type === "category" ? (row.category ?? "OTHER") : row.bucket;
        values.set(key, (values.get(key) ?? 0n) + BigInt(row.amount_minor));
      });
    return [...values.entries()]
      .map(([key, value]) => [key, sumMinorUnits([value.toString()])] as const)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-8);
  }, [currency, rows, type]);
  const max = Math.max(0, ...totals.map(([, value]) => value));
  const chartWidth = Math.max(260, totals.length * 38);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${t("insightsOpenDetails")}`}
      onPress={onOpen}
    >
      <Card style={{ padding: 16, gap: 10 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Text
            style={{
              color: theme.ink,
              fontSize: 19,
              lineHeight: 26,
              fontWeight: "700",
              flex: 1,
            }}
          >
            {type === "price" && totals.length
              ? `${title} · ${rows.find((row) => row.quantity_unit)?.quantity_unit}`
              : title}
          </Text>
          <Text style={{ color: theme.primary, fontSize: 20 }}>↗</Text>
        </View>
        {totals.length ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <Svg width={chartWidth} height={104} accessibilityLabel={title}>
              <Line
                x1="0"
                y1="82"
                x2={chartWidth}
                y2="82"
                stroke={theme.line}
              />
              {totals.map(([key, value], index) => {
                const height = max > 0 ? Math.max(3, (value / max) * 62) : 3;
                return (
                  <Rect
                    key={key}
                    x={index * 38 + 8}
                    y={82 - height}
                    width="22"
                    height={height}
                    rx="7"
                    fill={color}
                  />
                );
              })}
            </Svg>
          </ScrollView>
        ) : (
          <AppText muted>{t("reportNoRecords")}</AppText>
        )}
        <Text
          style={{
            color: theme.primary,
            fontWeight: "700",
            minHeight: 28,
            textAlign: "right",
          }}
        >
          {t("insightsOpenDetails")}
        </Text>
      </Card>
    </Pressable>
  );
}

export function Insights() {
  const router = useRouter();
  const active = useActiveVehicle();
  const vehicles = useVehicles();
  const vehicle = active.vehicle;
  const user = useAccountId();
  const { development } = useSession();
  const theme = useTheme();
  const [range, setRange] = useState<InsightRange>("month");
  const [customBounds, setCustomBounds] = useState<{
    start: string | null;
    end: string | null;
  } | null>(null);
  const [vehicleId, setVehicleId] = useState<string | null>(null);
  const selectedVehicle =
    vehicles.data?.find((v) => v.id === vehicleId) ?? vehicle;
  const selectedAccess = usePermissions(selectedVehicle?.id);
  const allowedVehicle =
    vehicles.data?.some((v) => v.id === selectedVehicle?.id) ?? false;
  const today = selectedVehicle ? localToday(selectedVehicle.timezone) : "";
  const bounds = boundsForRange(range, today, customBounds ?? undefined);
  const before = previousBounds(bounds, today, range);
  const canFuel =
    selectedAccess.data?.["reports.read"] === true &&
    selectedAccess.data?.[readPermission("fuel")] === true;
  const canExpenses =
    selectedAccess.data?.["reports.read"] === true &&
    selectedAccess.data?.[readPermission("expenses")] === true;
  const canDocuments =
    selectedAccess.data?.["reports.read"] === true &&
    selectedAccess.data?.[readPermission("documents")] === true;
  const bucket = analyticsBucketForRange(range, customBounds ?? undefined);
  const query = useQueries({
    queries: [bounds, before].map((period, index) => ({
      queryKey: [
        user,
        selectedVehicle?.id,
        "insights-aggregate",
        range,
        period.start,
        period.end,
        bucket,
        index,
      ],
      enabled:
        !!user &&
        !!selectedVehicle &&
        allowedVehicle &&
        selectedAccess.data?.["reports.read"] === true &&
        (canFuel || canExpenses) &&
        (index === 0 || range !== "all"),
      staleTime: 2 * 60_000,
      gcTime: 15 * 60_000,
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        fetchScopedInsightAggregate({
          user: user!,
          vehicles: [selectedVehicle!.id],
          development,
          start: period.start,
          end: period.end,
          bucket,
          timeZones: { [selectedVehicle!.id]: selectedVehicle!.timezone },
          signal,
        }),
    })),
  });
  const documentSummary = useQuery({
    queryKey: [user, selectedVehicle?.id, "insights-document-summary"],
    enabled: !!user && !!selectedVehicle && allowedVehicle && canDocuments,
    staleTime: 5 * 60_000,
    gcTime: 15 * 60_000,
    queryFn: ({ signal }) =>
      fetchDocumentInsightSummary([selectedVehicle!.id], development, signal, {
        [selectedVehicle!.id]: selectedVehicle!.timezone,
      }),
  });
  const loading =
    active.isPending ||
    vehicles.isPending ||
    selectedAccess.isPending ||
    query.some((q, index) => (index === 0 || range !== "all") && q.isPending);
  const error =
    active.error ||
    vehicles.error ||
    selectedAccess.error ||
    query.find((q) => q.error)?.error;
  const rawRows = query[0]?.data;
  const rows = useMemo(() => rawRows ?? [], [rawRows]);
  const previousRows = query[1]?.data ?? [];
  const currency = selectedVehicle?.default_currency_code ?? "INR";
  const availableCurrencies = [
    ...new Set(rows.map((row) => row.currency_code)),
  ].filter((code) => code !== currency);
  const spend = aggregateAmounts(rows, currency);
  const previousSpend = aggregateAmounts(previousRows, currency);
  const change = compareValues(spend, previousSpend);
  const fuelSpend = aggregateAmounts(
    rows.filter((row) => row.record_type === "fuel"),
    currency,
  );
  const expenseSpend = aggregateAmounts(
    rows.filter((row) => row.record_type === "expenses"),
    currency,
  );
  const fuelQuantityByUnit = useMemo(() => {
    const result = new Map<string, number>();
    for (const row of rows) {
      if (row.record_type === "fuel" && row.quantity_unit) {
        result.set(
          row.quantity_unit,
          (result.get(row.quantity_unit) ?? 0) + Number(row.quantity ?? 0),
        );
      }
    }
    return [...result.entries()];
  }, [rows]);
  const updatedAt = query[0]?.dataUpdatedAt;
  const currentCount = rows.reduce((sum, row) => sum + row.record_count, 0);
  const previousCount = previousRows.reduce(
    (sum, row) => sum + row.record_count,
    0,
  );
  const smartInsight =
    range !== "all" &&
    availableCurrencies.length === 0 &&
    currentCount >= 3 &&
    previousCount >= 3 &&
    change.percentage !== null &&
    Math.abs(change.percentage) >= 5
      ? change
      : null;
  return (
    <Screen
      title={t("insightsTitle")}
      compact
      loading={query.some((q) => q.isFetching && !q.data)}
      onRefresh={() =>
        void Promise.all([
          active.refetch(),
          vehicles.refetch(),
          selectedAccess.refetch(),
          ...query.map((q) => q.refetch()),
        ])
      }
      refreshing={
        query.some((q) => q.isRefetching) || selectedAccess.isRefetching
      }
    >
      <VehicleHeader vehicleId={selectedVehicle?.id} />
      {vehicles.data && vehicles.data.length > 1 ? (
        <>
          <SectionHeading title={t("insightsVehicle")} small />
          <FilterChips
            items={vehicles.data.map((item) => ({
              id: item.id,
              label: item.nickname || item.model || t("reportSelectedVehicle"),
            }))}
            value={selectedVehicle?.id ?? ""}
            onChange={setVehicleId}
          />
        </>
      ) : null}
      {selectedVehicle ? (
        <AppText muted>
          {selectedVehicle.nickname ||
            selectedVehicle.model ||
            t("reportSelectedVehicle")}
        </AppText>
      ) : null}
      {error ? (
        <ErrorState
          message={t("insightsLoadError")}
          retry={() =>
            void Promise.all([
              active.refetch(),
              vehicles.refetch(),
              selectedAccess.refetch(),
              ...query.map((q) => q.refetch()),
            ])
          }
        />
      ) : loading ? (
        <PageSkeleton shape="dashboard" />
      ) : !selectedVehicle ? (
        <AppText muted>{r("noVehicle")}</AppText>
      ) : selectedAccess.data?.["reports.read"] !== true ? (
        <AppText muted>{t("insightsNoReportAccess")}</AppText>
      ) : !canFuel && !canExpenses ? (
        <AppText muted>{t("insightsNoRecordsAccess")}</AppText>
      ) : (
        <>
          <InsightFilters
            value={range}
            customBounds={customBounds}
            latestDate={today}
            onChange={(next, dates) => {
              setRange(next);
              setCustomBounds(dates ?? null);
            }}
          />
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Card style={{ flex: 1, padding: 14, gap: 6 }}>
              <ColorIcon name="wallet-outline" tone="amber" size={18} />
              <AppText muted>{t("reportTotalSpend")}</AppText>
              <InsightMoneyValue value={insightMoneyIn(spend, currency)} />
              <Text
                style={{
                  color:
                    change.direction === "up"
                      ? "#B56A10"
                      : change.direction === "down"
                        ? "#168568"
                        : theme.muted,
                  fontSize: 13,
                  fontWeight: "600",
                }}
              >
                {range === "all" || change.percentage === null
                  ? t("insightsNoPreviousComparison")
                  : `${change.percentage > 0 ? "+" : ""}${change.percentage.toFixed(1)}% ${t("insightsVsPrevious")}`}
              </Text>
            </Card>
            <Card style={{ flex: 1, padding: 14, gap: 6 }}>
              <ColorIcon name="speedometer-outline" tone="blue" size={18} />
              <AppText muted>{t("insightsFuelDistance")}</AppText>
              {fuelQuantityByUnit.length ? (
                fuelQuantityByUnit.map(([unit, amount]) => (
                  <AppText key={unit} large>
                    {amount.toLocaleString(undefined, {
                      maximumFractionDigits: 2,
                    })}{" "}
                    {unit}
                  </AppText>
                ))
              ) : (
                <AppText large>—</AppText>
              )}
            </Card>
          </View>
          {availableCurrencies.length ? (
            <AppText muted>
              {t("insightsOtherCurrencies").replace(
                "{currencies}",
                availableCurrencies.join(", "),
              )}
            </AppText>
          ) : null}
          {(canFuel || canExpenses) && (
            <Card
              style={{
                padding: 14,
                flexDirection: "row",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <View style={{ flex: 1 }}>
                <AppText muted>{t("insightsFuelSpend")}</AppText>
                <InsightMoneyValue
                  value={canFuel ? insightMoneyIn(fuelSpend, currency) : "—"}
                />
              </View>
              <View style={{ flex: 1 }}>
                <AppText muted>{t("insightsExpenseSpend")}</AppText>
                <InsightMoneyValue
                  value={
                    canExpenses ? insightMoneyIn(expenseSpend, currency) : "—"
                  }
                />
              </View>
            </Card>
          )}
          <SectionHeading title={t("insightsChartPreviews")} small />
          <ChartPreview
            title={t("reportRecordedSpend")}
            rows={rows.filter(
              (row) =>
                row.record_type === "fuel" || row.record_type === "expenses",
            )}
            currency={currency}
            color={theme.primary}
            type="spend"
            onOpen={() =>
              router.push({
                pathname: "/insights/chart/[metric]",
                params: {
                  metric: "spend",
                  vehicleId: selectedVehicle.id,
                  range,
                  customStart: customBounds?.start ?? "",
                  customEnd: customBounds?.end ?? "",
                },
              })
            }
          />
          {canExpenses ? (
            <ChartPreview
              title={t("reportExpenseCategories")}
              rows={rows.filter((row) => row.record_type === "expenses")}
              currency={currency}
              color="#F0A648"
              type="category"
              onOpen={() =>
                router.push({
                  pathname: "/insights/chart/[metric]",
                  params: {
                    metric: "categories",
                    vehicleId: selectedVehicle.id,
                    range,
                    customStart: customBounds?.start ?? "",
                    customEnd: customBounds?.end ?? "",
                  },
                })
              }
            />
          ) : null}
          {canFuel ? (
            <ChartPreview
              title={t("insightsFuelPriceTrend")}
              rows={rows.filter((row) => row.record_type === "fuel")}
              currency={currency}
              color="#138A91"
              type="price"
              onOpen={() =>
                router.push({
                  pathname: "/insights/chart/[metric]",
                  params: {
                    metric: "fuel-price",
                    vehicleId: selectedVehicle.id,
                    range,
                    customStart: customBounds?.start ?? "",
                    customEnd: customBounds?.end ?? "",
                  },
                })
              }
            />
          ) : null}
          {smartInsight ? (
            <Card
              style={{
                padding: 14,
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
              }}
            >
              <ColorIcon
                name={
                  smartInsight.direction === "up"
                    ? "trending-up-outline"
                    : "trending-down-outline"
                }
                tone={smartInsight.direction === "up" ? "amber" : "mint"}
                size={19}
              />
              <AppText muted>
                {(smartInsight.direction === "up"
                  ? t("insightsSpendingUp")
                  : t("insightsSpendingDown")
                ).replace(
                  "{percent}",
                  Math.abs(smartInsight.percentage!).toFixed(1),
                )}
              </AppText>
            </Card>
          ) : null}
          <SectionHeading title={t("insightsDetailedSections")} small />
          <Card style={{ padding: 4 }}>
            {[
              {
                id: "fuel",
                label: t("insightsFuelCharging"),
                icon: "flash-outline",
                show: canFuel,
              },
              {
                id: "expenses",
                label: t("reportExpenseCategories"),
                icon: "pie-chart-outline",
                show: canExpenses,
              },
              {
                id: "maintenance",
                label: t("insightsMaintenance"),
                icon: "construct-outline",
                show: canExpenses,
              },
              {
                id: "documents",
                label: t("insightsDocuments"),
                icon: "document-text-outline",
                show: canDocuments,
              },
            ]
              .filter((item) => item.show)
              .map((item) => (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  onPress={() =>
                    router.push({
                      pathname: "/insights/section/[section]",
                      params: {
                        section: item.id,
                        vehicleId: selectedVehicle.id,
                        range,
                        customStart: customBounds?.start ?? "",
                        customEnd: customBounds?.end ?? "",
                      },
                    })
                  }
                  style={{
                    minHeight: 60,
                    paddingHorizontal: 12,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                    borderBottomColor: theme.line,
                    borderBottomWidth: 1,
                  }}
                >
                  <ColorIcon name={item.icon as never} tone="mint" size={18} />
                  <Text style={{ flex: 1, color: theme.ink, fontSize: 16 }}>
                    {item.label}
                  </Text>
                  <Text style={{ color: theme.muted, fontSize: 20 }}>›</Text>
                </Pressable>
              ))}
          </Card>
          {(vehicles.data?.filter((item) => !item.archived_at).length ?? 0) >
          1 ? (
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                router.push({
                  pathname: "/insights/compare",
                  params: {
                    vehicleIds: selectedVehicle.id,
                    range,
                    customStart: customBounds?.start ?? "",
                    customEnd: customBounds?.end ?? "",
                  },
                })
              }
              style={{
                minHeight: 56,
                paddingHorizontal: 16,
                borderRadius: 14,
                borderWidth: 1,
                borderColor: theme.line,
                backgroundColor: theme.surface,
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  color: theme.primary,
                  fontSize: 16,
                  fontWeight: "700",
                }}
              >
                {t("insightsCompareVehicles")}
              </Text>
            </Pressable>
          ) : null}
          <Card style={{ padding: 14, gap: 8 }}>
            <InsightHeading title={t("insightsDocuments")} />
            {canDocuments ? (
              documentSummary.isPending ? (
                <AppText muted>{t("insightsLoadingSummary")}</AppText>
              ) : documentSummary.error ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void documentSummary.refetch()}
                  style={{ minHeight: 48, justifyContent: "center" }}
                >
                  <AppText muted>{t("insightsLoadErrorRetry")}</AppText>
                </Pressable>
              ) : documentSummary.data?.[0]?.total_count ? (
                <AppText muted>
                  {t("insightsDocumentStatusSummary")
                    .replace(
                      "{upcoming}",
                      String(documentSummary.data[0].upcoming_count),
                    )
                    .replace(
                      "{overdue}",
                      String(documentSummary.data[0].overdue_count),
                    )}
                </AppText>
              ) : (
                <AppText muted>{t("insightsNoDocumentsYet")}</AppText>
              )
            ) : (
              <AppText muted>{t("insightsDocumentsUnavailable")}</AppText>
            )}
          </Card>
          <Card style={{ padding: 14, gap: 4 }}>
            <AppText muted>
              {t("insightsRangeSummary").replace(
                "{range}",
                range === "custom"
                  ? `${customBounds?.start ?? ""} – ${customBounds?.end ?? ""}`
                  : t(
                      (
                        {
                          today: "insightsToday",
                          yesterday: "insightsYesterday",
                          last7: "insightsLast7",
                          last30: "insightsLast30",
                          week: "reportThisWeek",
                          lastWeek: "insightsLastWeek",
                          month: "reportThisMonth",
                          lastMonth: "insightsLastMonth",
                          quarter: "insightsThisQuarter",
                          last3Months: "insightsLast3Months",
                          last6Months: "insightsLast6Months",
                          year: "reportThisYear",
                          lastYear: "insightsLastYear",
                          all: "reportAllTime",
                          custom: "insightsCustomRange",
                        } as const
                      )[range] as never,
                    ),
              )}
            </AppText>
            <AppText muted>{t("insightsStoredPeriodNote")}</AppText>
          </Card>
          {updatedAt ? (
            <AppText muted>
              {t("insightsLastUpdated").replace(
                "{time}",
                formatDate(
                  new Date(updatedAt),
                  { hour: "2-digit", minute: "2-digit" },
                  selectedVehicle.timezone,
                ),
              )}
            </AppText>
          ) : null}
        </>
      )}
    </Screen>
  );
}
