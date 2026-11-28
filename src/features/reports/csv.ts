import { t } from "@/src/lib/i18n";
import { minorUnitsDecimal } from "@/src/utils/currency";
import type { Report } from "./reportData";
import { reportCategoryLabel } from "./reportData";

export function csvCell(value: unknown) {
  const raw = String(value ?? "");
  const safe = /^[\s\uFEFF]*[=+\-@]|^[\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}
export function reportCsv(report: Report) {
  const columns = [
    t("reportLedgerDate"),
    t("reportLedgerType"),
    t("reportLedgerCategory"),
    t("reportLedgerDescription"),
    t("reportLedgerAmount"),
    t("reportLedgerCurrency"),
    t("reportLedgerQuantity"),
    t("reportLedgerQuantityUnit"),
    t("reportLedgerKm"),
    t("reportLedgerHours"),
    t("reportLedgerPayment"),
  ];
  return [
    columns.map(csvCell).join(","),
    ...report.ledger.map((row) =>
      [
        row.date,
        row.type === "fuel" ? t("reportFuelLabel") : t("reportExpenseLabel"),
        reportCategoryLabel(row.category),
        row.description,
        minorUnitsDecimal(row.amount_minor, row.currency_code),
        row.currency_code,
        row.quantity,
        row.quantity_unit,
        row.km_reading,
        row.hours_reading,
        row.payment_method,
      ]
        // Amount is generated from a checked integer, so keep negatives numeric in Excel.
        .map((value, index) => (index === 4 ? `"${value}"` : csvCell(value)))
        .join(","),
    ),
  ].join("\r\n");
}
