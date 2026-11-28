import { useState } from "react";
import { FilterChips } from "@/src/components/ui/FilterChips";
import { SectionHeading } from "@/src/components/ui/premium";
import { t } from "@/src/lib/i18n";
import { Screen, Card, AppText, ErrorState } from "@/src/components/ui";
import { VehicleHeader } from "@/src/components/navigation/VehicleHeader";
import { useActiveVehicle } from "@/src/features/garage/hooks";
import { useSession, useAccountId } from "@/src/features/auth/session";
import {
  access as verifyAccess,
  listRecords,
} from "@/src/features/records/api";
import { usePermissions } from "@/src/features/records/hooks";
import { dateInZone } from "@/src/features/progress/schema";
import { useQuery } from "@/src/lib/query";
import { r } from "@/src/features/records/copy";
import { exportText, exportPdf } from "./export";
import { reportCsv } from "./csv";
import { reportHtml } from "./reportHtml";
import { ExportActions } from "./ExportActions";
import {
  buildReport,
  exactReportAmount,
  reportBounds,
  type ReportKind,
} from "./reportData";
import { fetchScopedInsightAggregate } from "./analyticsApi";
import type { InsightPeriod } from "./insightPeriods";
import type { CurrencyCode } from "@/src/utils/currency";

export function Reports() {
  const vehicle = useActiveVehicle().vehicle;
  const user = useAccountId();
  const { development } = useSession();
  const access = usePermissions(vehicle?.id);
  const [error, setError] = useState("");
  const [failedFormat, setFailedFormat] = useState<"csv" | "pdf" | null>(null);
  const [busy, setBusy] = useState(false);
  const [period, setPeriod] = useState<InsightPeriod>("month");
  const today = vehicle ? dateInZone(new Date(), vehicle.timezone) : "";
  const bounds = reportBounds(period, today);
  const canReport = access.data?.["reports.read"] === true;
  const canFuel = access.data?.["fuel.read"] === true;
  const canExpenses = access.data?.["expenses.read"] === true;
  const preview = useQuery({
    queryKey: [
      user,
      vehicle?.id,
      "report-preview",
      period,
      bounds.start,
      bounds.end,
      canFuel,
      canExpenses,
    ],
    enabled: !!user && !!vehicle && canReport && (canFuel || canExpenses),
    staleTime: 2 * 60_000,
    gcTime: 15 * 60_000,
    queryFn: ({ signal }) =>
      fetchScopedInsightAggregate({
        user: user!,
        vehicles: [vehicle!.id],
        development,
        start: bounds.start,
        end: bounds.end,
        bucket: "month",
        timeZones: { [vehicle!.id]: vehicle!.timezone },
        signal,
      }),
  });
  const previewRows = preview.data ?? [];
  const count = previewRows.reduce((sum, row) => sum + row.record_count, 0);
  const totals = new Map<string, bigint>();
  for (const row of previewRows)
    totals.set(
      row.currency_code,
      (totals.get(row.currency_code) ?? 0n) + BigInt(row.amount_minor),
    );
  const previewLoading =
    !!vehicle &&
    !!user &&
    canReport &&
    (canFuel || canExpenses) &&
    preview.isPending;
  const loading = !!vehicle && !!user && access.isPending;

  const exportData = async (format: "csv" | "pdf") => {
    if (!vehicle || !user || loading || busy || !canReport) return;
    setBusy(true);
    setError("");
    setFailedFormat(null);
    try {
      const permissions = await verifyAccess(vehicle.id, development);
      if (!permissions["reports.read"]) throw new Error(r("permission"));
      const allowed = (["fuel", "expenses"] as const).filter(
        (kind) => permissions[`${kind}.read`] === true,
      );
      if (!allowed.length) throw new Error(r("permission"));
      const records = (
        await Promise.all(
          allowed.map(async (kind) =>
            (await listRecords(user, vehicle.id, kind, development)).map(
              (row) => ({ ...row, kind }),
            ),
          ),
        )
      ).flat();
      const generatedAt = new Date().toISOString();
      const report = buildReport({ vehicle, period, generatedAt, records });
      const current = await verifyAccess(vehicle.id, development);
      if (
        !current["reports.read"] ||
        allowed.some((kind: ReportKind) => current[`${kind}.read`] !== true)
      )
        throw new Error(t("reportAccessChanged"));
      const name = `GaadiPulse-report-${period}-${generatedAt.slice(0, 10)}`;
      if (format === "csv")
        await exportText(
          reportCsv(report),
          `${name}.csv`,
          "text/csv;charset=utf-8",
        );
      else await exportPdf(reportHtml(report));
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : String(failure));
      setFailedFormat(format);
    } finally {
      setBusy(false);
    }
  };

  if (access.error)
    return (
      <Screen title={r("reports")}>
        <ErrorState
          message={access.error.message}
          retry={() => void access.refetch()}
        />
      </Screen>
    );
  return (
    <Screen
      compact
      title={r("reports")}
      loading={loading || busy || previewLoading}
      banner="reports"
    >
      <VehicleHeader />
      {!vehicle ? (
        <AppText muted>{t("reportSelectedVehicle")}</AppText>
      ) : !canReport && !loading ? (
        <AppText>{r("permission")}</AppText>
      ) : (
        <>
          <SectionHeading title={t("reportPeriod")} />
          <FilterChips
            items={(["week", "month", "year", "all"] as const).map((id) => ({
              id,
              label: r(id),
            }))}
            value={period}
            onChange={(value) => setPeriod(value as InsightPeriod)}
          />
          <Card style={{ padding: 16, gap: 10 }}>
            <SectionHeading title={t("reportPreviewTitle")} />
            <AppText muted>
              {vehicle.nickname || vehicle.model || t("reportSelectedVehicle")}{" "}
              ·{" "}
              {bounds.start
                ? t("reportDateRange")
                    .replace("{start}", bounds.start)
                    .replace("{end}", bounds.end ?? bounds.start)
                : t("reportAllTime")}
            </AppText>
            {preview.error ? (
              <ErrorState
                message={t("insightsLoadError")}
                retry={() => void preview.refetch()}
              />
            ) : previewLoading ? (
              <AppText muted>{t("loading")}</AppText>
            ) : (
              <>
                <AppText>
                  {t("reportSummaryRecords")}: {count}
                </AppText>
                {count === 0 ? (
                  <AppText muted>{t("reportEmptyPeriod")}</AppText>
                ) : (
                  [...totals.entries()]
                    .sort(([a], [b]) => a.localeCompare(b))
                    .map(([currency, amount]) => (
                      <AppText key={currency}>
                        {currency}{" "}
                        {exactReportAmount(amount, currency as CurrencyCode)}
                      </AppText>
                    ))
                )}
              </>
            )}
          </Card>
          <AppText muted>{t("reportGenerateOnDemand")}</AppText>
          <ExportActions
            disabled={
              busy || loading || !canReport || (!canFuel && !canExpenses)
            }
            onExport={(format) => void exportData(format)}
          />
        </>
      )}
      {error ? (
        <ErrorState
          message={error}
          retry={() => {
            if (failedFormat) void exportData(failedFormat);
          }}
        />
      ) : null}
    </Screen>
  );
}
