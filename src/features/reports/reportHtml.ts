import type { Report } from "./reportData";
import { exactReportAmount, reportCategoryLabel } from "./reportData";
import { t } from "@/src/lib/i18n";

const escape = (value: unknown) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (ch) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[ch]!,
  );
const cell = (value: unknown) => `<td>${escape(value)}</td>`;
export function reportHtml(report: Report) {
  const range = report.period.start_date
    ? t("reportDateRange")
        .replace("{start}", report.period.start_date)
        .replace("{end}", report.period.end_date ?? report.period.start_date)
    : t("reportAllTime");
  const sections = report.summary_by_currency
    .map(
      (summary) => `<section><h2>${escape(summary.currency_code)}</h2>
    <table><tbody>
      <tr><th>${escape(t("reportFuelSpend"))}</th>${cell(exactReportAmount(BigInt(summary.fuel_minor), summary.currency_code))}</tr>
      <tr><th>${escape(t("reportExpenseSpend"))}</th>${cell(exactReportAmount(BigInt(summary.expense_minor), summary.currency_code))}</tr>
      <tr><th>${escape(t("reportTotalSpend"))}</th>${cell(exactReportAmount(BigInt(summary.total_minor), summary.currency_code))}</tr>
    </tbody></table>${summary.categories.length ? `<h3>${escape(t("reportExpenseCategories"))}</h3><table><tbody>${summary.categories.map((item) => `<tr><th>${escape(reportCategoryLabel(item.category))}</th>${cell(exactReportAmount(BigInt(item.amount_minor), summary.currency_code))}</tr>`).join("")}</tbody></table>` : ""}</section>`,
    )
    .join("");
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  @page{margin:18mm 14mm}body{font:11pt sans-serif;color:#17332d}h1{font-size:22pt}h2{font-size:16pt;margin-top:20pt}h3{font-size:12pt}p{line-height:1.4}table{border-collapse:collapse;width:100%}th,td{border:1px solid #d5e2dd;padding:7px;text-align:left}th{background:#edf5f1;width:45%}tr{page-break-inside:avoid}.meta{color:#4b625b}
  </style></head><body><h1>${escape(t("reportDocumentTitle"))}</h1>
  <p class="meta">${escape(t("reportVehicle"))}: ${escape(report.vehicle_name)}<br>${escape(t("reportPeriod"))}: ${escape(range)}<br>${escape(t("reportTimezone"))}: ${escape(report.timezone)}<br>${escape(t("reportGeneratedAtUtc"))}: ${escape(report.generated_at)}</p>
  <h2>${escape(t("reportSummary"))}</h2><p>${escape(t("reportSummaryRecords"))}: ${report.record_count} · ${escape(t("reportFuelLabel"))}: ${report.fuel_count} · ${escape(t("reportExpenseLabel"))}: ${report.expense_count}</p>
  ${report.record_count ? sections : `<p>${escape(t("reportEmptyPeriod"))}</p>`}</body></html>`;
}
