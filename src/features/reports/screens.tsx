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
  readPermission,
} from "@/src/features/records/api";
import { usePermissions } from "@/src/features/records/hooks";
import { observations as loadObservations } from "@/src/features/meters/api";
import { r } from "@/src/features/records/copy";
import { exportText, exportPdf } from "./export";
import { reportCsv } from "./csv";
import { reportHtml } from "./reportHtml";
import { ExportActions } from "./ExportActions";
import { buildReport, type ReportKind } from "./reportData";
import type { InsightPeriod } from "./insightPeriods";

const kinds: ReportKind[] = [
  "fuel",
  "expenses",
  "meters",
  "reminders",
  "documents",
];
type ExportFormat = "json" | "csv" | "pdf";

export function Reports() {
  const vehicle = useActiveVehicle().vehicle;
  const user = useAccountId();
  const { development } = useSession();
  const access = usePermissions(vehicle?.id);
  const [error, setError] = useState("");
  const [failedFormat, setFailedFormat] = useState<ExportFormat | null>(null);
  const [busy, setBusy] = useState(false);
  const [period, setPeriod] = useState<InsightPeriod>("month");
  const loading = !!vehicle && !!user && access.isPending;
  const includedKinds = kinds.filter(
    (kind) =>
      access.data?.["reports.read"] === true &&
      access.data?.[readPermission(kind)] === true,
  );

  const exportData = async (format: ExportFormat) => {
    if (
      !vehicle ||
      !user ||
      loading ||
      busy ||
      access.data?.["reports.read"] !== true
    )
      return;
    setBusy(true);
    setError("");
    setFailedFormat(null);
    try {
      const permissions = await verifyAccess(vehicle.id, development);
      if (!permissions["reports.read"]) throw new Error(r("permission"));
      const allowed = kinds.filter(
        (kind) => permissions[readPermission(kind)] === true,
      );
      const records = (
        await Promise.all(
          allowed.map(async (kind) =>
            (await listRecords(user, vehicle.id, kind, development)).map(
              (row) => ({ ...row, kind }),
            ),
          ),
        )
      ).flat();
      const meterAllowed = permissions["meters.read"] === true;
      const observations = [];
      if (meterAllowed) {
        for (let offset = 0; ; offset += 100) {
          const page = await loadObservations(
            user,
            vehicle.id,
            development,
            true,
            offset,
            100,
          );
          observations.push(...page);
          if (page.length < 100) break;
        }
      }
      const generatedAt = new Date().toISOString();
      const report = buildReport({
        vehicle,
        period,
        generatedAt,
        records,
        observations,
        includedKinds: allowed,
        canReadMeters: meterAllowed,
      });
      const currentPermissions = await verifyAccess(vehicle.id, development);
      if (
        !currentPermissions["reports.read"] ||
        allowed.some(
          (kind) => currentPermissions[readPermission(kind)] !== true,
        ) ||
        (meterAllowed && currentPermissions["meters.read"] !== true)
      )
        throw new Error(t("reportAccessChanged"));
      const name = `GaadiPulse-${vehicle.id}-${period}-${generatedAt.slice(0, 10)}`;
      if (format === "json") {
        await exportText(
          JSON.stringify(report, null, 2),
          `${name}.json`,
          "application/json",
        );
      } else if (format === "csv") {
        await exportText(
          reportCsv(report),
          `${name}.csv`,
          "text/csv;charset=utf-8",
        );
      } else {
        await exportPdf(reportHtml(report));
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : String(failure));
      setFailedFormat(format);
    } finally {
      setBusy(false);
    }
  };

  if (access.error) {
    return (
      <Screen title={r("reports")}>
        <ErrorState
          message={access.error.message}
          retry={() => void access.refetch()}
        />
      </Screen>
    );
  }
  return (
    <Screen
      compact
      title={r("reports")}
      loading={loading || busy}
      banner="reports"
    >
      <VehicleHeader />
      <AppText muted>{r("authorizedScope")}</AppText>
      {access.data && !access.data["reports.read"] ? (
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
          <Card style={{ padding: 16, gap: 8 }}>
            <SectionHeading title={t("reportConfigurationTitle")} />
            {vehicle ? (
              <AppText muted>
                {t("reportVehicle")}:{" "}
                {vehicle.nickname ||
                  vehicle.model ||
                  t("reportSelectedVehicle")}{" "}
                · {t("reportTimezone")}: {vehicle.timezone}
              </AppText>
            ) : null}
            <AppText muted>
              {t("reportIncludedTypes")}{" "}
              {includedKinds.join(", ") || t("reportNone")}
            </AppText>
            <AppText muted>{t("reportGenerateOnDemand")}</AppText>
            <ExportActions
              disabled={
                busy ||
                loading ||
                !vehicle ||
                access.data?.["reports.read"] !== true
              }
              onExport={(format) => void exportData(format)}
            />
          </Card>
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
