import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQueries } from "@tanstack/react-query";
import { useQuery } from "@/src/lib/query";
import { AppText, Card, ErrorState, Screen } from "@/src/components/ui";
import { PageSkeleton } from "@/src/components/ui/PageSkeleton";
import { FilterChips } from "@/src/components/ui/FilterChips";
import { useVehicles } from "@/src/features/garage/hooks";
import { useSession, useAccountId } from "@/src/features/auth/session";
import { usePermissions } from "@/src/features/records/hooks";
import { readPermission } from "@/src/features/records/api";
import { insightMoneyIn } from "@/src/utils/money";
import { InsightHeading, InsightMoneyValue } from "./InsightMoneyValue";
import type { CurrencyCode } from "@/src/utils/currency";
import { t } from "@/src/lib/i18n";
import { useTheme } from "@/src/lib/theme";
import {
  localToday,
  boundsForRange,
  previousBounds,
  type InsightRange,
} from "./analytics";
import { InsightFilters } from "./InsightFilters";
import {
  fetchDocumentInsightSummary,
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

export function InsightSectionDetail({
  section,
}: {
  section: "maintenance" | "documents";
}) {
  const params = useLocalSearchParams<{
    vehicleId?: string;
    range?: string;
    customStart?: string;
    customEnd?: string;
    creatorId?: string;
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
  const customBounds =
    range === "custom" && params.customStart && params.customEnd
      ? { start: params.customStart, end: params.customEnd }
      : null;
  const today = vehicle ? localToday(vehicle.timezone) : "";
  const bounds = boundsForRange(range, today, customBounds ?? undefined);
  const previous = previousBounds(bounds, today, range);
  const canReadExpenses = access.data?.[readPermission("expenses")] === true;
  const canReadDocuments = access.data?.[readPermission("documents")] === true;
  const canReadReports = access.data?.["reports.read"] === true;
  const supported =
    section === "maintenance" ? canReadExpenses : canReadDocuments;
  const allowed = canReadReports && supported;
  const requestedCreatorId =
    typeof params.creatorId === "string" ? params.creatorId : null;
  const creatorId = access.data?.owner === true ? requestedCreatorId : null;
  const periods = section === "maintenance" ? [bounds, previous] : [];
  const queries = useQueries({
    queries: periods.map((period, index) => ({
      queryKey: [
        user,
        vehicleId,
        "insights-maintenance",
        range,
        period.start,
        period.end,
        creatorId,
        index,
      ],
      enabled:
        !!user && !!vehicle && allowed && (index === 0 || range !== "all"),
      staleTime: 2 * 60_000,
      gcTime: 15 * 60_000,
      queryFn: ({ signal }) =>
        fetchScopedInsightAggregate({
          user: user!,
          vehicles: [vehicleId],
          development,
          start: period.start,
          end: period.end,
          bucket: "month",
          timeZones: { [vehicleId]: vehicle!.timezone },
          creator: creatorId,
          recordType: "expenses",
          category: "SERVICE",
          signal,
        }),
    })),
  });
  const creatorQuery = useQuery({
    queryKey: [user, vehicleId, "insights-creators"],
    enabled:
      section === "maintenance" &&
      !!user &&
      !!vehicle &&
      allowed &&
      access.data?.owner === true &&
      !development,
    staleTime: 5 * 60_000,
    gcTime: 15 * 60_000,
    queryFn: ({ signal }) =>
      fetchInsightCreators(user!, [vehicleId], development, signal),
  });
  const documentQuery = useQueries({
    queries: [
      {
        queryKey: [user, vehicleId, "insights-document-summary"],
        enabled: section === "documents" && !!user && !!vehicle && allowed,
        staleTime: 5 * 60_000,
        gcTime: 15 * 60_000,
        queryFn: ({ signal }) =>
          fetchDocumentInsightSummary([vehicleId], development, signal, {
            [vehicleId]: vehicle!.timezone,
          }),
      },
    ],
  });
  const current = useMemo(() => queries[0]?.data ?? [], [queries]);
  const prior = useMemo(() => queries[1]?.data ?? [], [queries]);
  const currency = (vehicle?.default_currency_code ?? "INR") as CurrencyCode;
  const docs = documentQuery[0]?.data?.[0];
  const queryError =
    queries.find((query) => query.error)?.error ?? documentQuery[0]?.error;
  const loading =
    vehicles.isPending ||
    access.isPending ||
    (section === "maintenance" &&
      queries.some(
        (query, index) => (index === 0 || range !== "all") && query.isPending,
      )) ||
    (section === "documents" && documentQuery.some((query) => query.isPending));
  const [currencySelection, setCurrencySelection] = useState<string>(currency);
  const currencies = [...new Set(current.map((row) => row.currency_code))];
  const displayCurrency = (
    currencies.includes(currencySelection) ? currencySelection : currency
  ) as CurrencyCode;
  const selectedAmount = current
    .filter((row) => row.currency_code === displayCurrency)
    .reduce((sum, row) => sum + Number(row.amount_minor), 0);
  const selectedCount = current
    .filter((row) => row.currency_code === displayCurrency)
    .reduce((sum, row) => sum + row.record_count, 0);
  const selectedPrevious = prior
    .filter((row) => row.currency_code === displayCurrency)
    .reduce((sum, row) => sum + Number(row.amount_minor), 0);
  const selectedChartRows = useMemo(
    () =>
      current
        .filter((row) => row.currency_code === displayCurrency)
        .slice()
        .sort((a, b) => a.bucket.localeCompare(b.bucket)),
    [current, displayCurrency],
  );
  const selectedMax = Math.max(
    0,
    ...selectedChartRows.map((row) => Number(row.amount_minor)),
  );
  const errorRetry = () =>
    void Promise.all([
      vehicles.refetch(),
      access.refetch(),
      ...queries.map((query) => query.refetch()),
      ...documentQuery.map((query) => query.refetch()),
    ]);

  return (
    <Screen
      title={
        section === "maintenance"
          ? t("insightsMaintenance")
          : t("insightsDocuments")
      }
      compact
      loading={loading && !queryError}
      onRefresh={errorRetry}
      refreshing={
        queries.some((query) => query.isRefetching) ||
        documentQuery.some((query) => query.isRefetching)
      }
    >
      {queryError ? (
        <ErrorState message={t("insightsLoadError")} retry={errorRetry} />
      ) : loading ? (
        <PageSkeleton shape="dashboard" />
      ) : !vehicle ? (
        <AppText muted>{t("insightsNoReportAccess")}</AppText>
      ) : !allowed ? (
        <AppText muted>
          {section === "maintenance"
            ? t("insightsNoExpenseAccess")
            : t("insightsDocumentsUnavailable")}
        </AppText>
      ) : section === "maintenance" ? (
        <>
          <AppText muted>
            {vehicle.nickname || vehicle.model || t("reportSelectedVehicle")}
          </AppText>
          <InsightFilters
            value={range}
            customBounds={customBounds}
            latestDate={today}
            onChange={(next, dates) =>
              router.setParams({
                range: next,
                customStart: dates?.start ?? "",
                customEnd: dates?.end ?? "",
              })
            }
          />
          {access.data?.owner === true && creatorQuery.data?.length ? (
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
          {currencies.length > 1 ? (
            <FilterChips
              items={currencies.map((id) => ({ id, label: id }))}
              value={displayCurrency}
              onChange={(value) => setCurrencySelection(value)}
            />
          ) : null}
          <Card style={{ padding: 16, gap: 8 }}>
            <AppText muted>{t("insightsMaintenanceSpend")}</AppText>
            <InsightMoneyValue
              value={insightMoneyIn(selectedAmount, displayCurrency)}
            />
            <AppText muted>
              {t("insightsMaintenanceRecordCount").replace(
                "{count}",
                String(selectedCount),
              )}
            </AppText>
            <AppText muted>
              {t("insightsPreviousPeriod").replace(
                "{value}",
                insightMoneyIn(selectedPrevious, displayCurrency),
              )}
            </AppText>
            <AppText muted>{t("insightsMaintenanceScope")}</AppText>
          </Card>
          <Card style={{ padding: 16, gap: 10 }}>
            <InsightHeading title={t("insightsMaintenanceTrend")} />
            {selectedChartRows.length ? (
              selectedChartRows.slice(-24).map((row) => {
                const width =
                  selectedMax > 0
                    ? Math.max(
                        4,
                        (Number(row.amount_minor) / selectedMax) * 100,
                      )
                    : 0;
                return (
                  <View key={row.bucket} style={{ gap: 6 }}>
                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        gap: 8,
                      }}
                    >
                      <AppText>{row.bucket}</AppText>
                      <AppText>
                        {insightMoneyIn(
                          Number(row.amount_minor),
                          displayCurrency,
                        )}
                      </AppText>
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
                          borderRadius: 8,
                          backgroundColor: "#7A5AF8",
                        }}
                      />
                    </View>
                  </View>
                );
              })
            ) : (
              <AppText muted>{t("insightsNoMaintenanceYet")}</AppText>
            )}
          </Card>
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              router.push({
                pathname: "/records/[kind]/[action]",
                params: {
                  kind: "expenses",
                  action: "add",
                  vehicle: vehicleId,
                  category: "SERVICE",
                },
              })
            }
            style={{
              minHeight: 56,
              borderRadius: 14,
              backgroundColor: theme.primary,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                color: theme.background,
                fontSize: 16,
                fontWeight: "700",
              }}
            >
              {t("insightsAddMaintenance")}
            </Text>
          </Pressable>
        </>
      ) : (
        <>
          <AppText muted>
            {vehicle.nickname || vehicle.model || t("reportSelectedVehicle")}
          </AppText>
          <AppText muted>{t("insightsDocumentTimeWindow")}</AppText>
          <Card style={{ padding: 16, gap: 14 }}>
            <StatusRow
              title={t("insightsDocumentsUpcoming")}
              value={docs?.upcoming_count ?? 0}
              tone="#0D8290"
            />
            <StatusRow
              title={t("insightsDocumentsOverdue")}
              value={docs?.overdue_count ?? 0}
              tone="#B42318"
            />
            <StatusRow
              title={t("insightsDocumentsWithoutExpiry")}
              value={docs?.without_expiry_count ?? 0}
              tone="#9A6700"
            />
            {!docs?.total_count ? (
              <AppText muted>{t("insightsNoDocumentsYet")}</AppText>
            ) : null}
            <AppText muted>{t("insightsDocumentsMetaOnly")}</AppText>
          </Card>
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              router.push({
                pathname: "/records/[kind]/[action]",
                params: {
                  kind: "documents",
                  action: "add",
                  vehicle: vehicleId,
                },
              })
            }
            style={{
              minHeight: 56,
              borderRadius: 14,
              backgroundColor: theme.primary,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                color: theme.background,
                fontSize: 16,
                fontWeight: "700",
              }}
            >
              {t("insightsAddDocument")}
            </Text>
          </Pressable>
        </>
      )}
    </Screen>
  );
}

function StatusRow({
  title,
  value,
  tone,
}: {
  title: string;
  value: number;
  tone: string;
}) {
  return (
    <View
      style={{
        minHeight: 56,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        borderBottomWidth: 1,
        borderBottomColor: tone + "44",
      }}
    >
      <AppText>{title}</AppText>
      <Text
        style={{
          color: tone,
          fontSize: 24,
          fontWeight: "800",
          fontVariant: ["tabular-nums"],
        }}
      >
        {value}
      </Text>
    </View>
  );
}
