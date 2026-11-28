import { dateInZone, shiftDay } from "@/src/features/progress/schema";
import type { RecordEntry } from "@/src/features/records/schema";
import {
  recordCurrency,
  recordMinorAmount,
} from "@/src/features/records/currency";
import { currencies, type CurrencyCode } from "@/src/utils/currency";
import { t } from "@/src/lib/i18n";
import { r, recordCopy } from "@/src/features/records/copy";
import type { InsightPeriod } from "./insightPeriods";

export type ReportKind = "fuel" | "expenses";
export type ReportRecord = RecordEntry & { kind: ReportKind };
export type ReportVehicle = {
  nickname: string | null;
  model?: string | null;
  timezone: string;
};
export type LedgerRow = {
  date: string;
  type: ReportKind;
  category: string;
  description: string;
  amount_minor: number;
  currency_code: CurrencyCode;
  quantity: string;
  quantity_unit: string;
  km_reading: string;
  hours_reading: string;
  payment_method: string;
};
export function reportBounds(
  period: InsightPeriod,
  today: string,
): { start: string | null; end: string | null } {
  if (period === "all") return { start: null, end: null };
  if (period === "week") {
    const start = shiftDay(
      today,
      -((new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7),
    );
    return { start, end: shiftDay(start, 6) };
  }
  if (period === "month") {
    const start = `${today.slice(0, 7)}-01`;
    const days = new Date(
      Date.UTC(Number(today.slice(0, 4)), Number(today.slice(5, 7)), 0),
    ).getUTCDate();
    return { start, end: shiftDay(start, days - 1) };
  }
  return {
    start: `${today.slice(0, 4)}-01-01`,
    end: `${today.slice(0, 4)}-12-31`,
  };
}
export function recordTimestamp(row: ReportRecord) {
  return String(row.payload.event_at ?? row.created_at);
}
const value = (input: unknown) => (input == null ? "" : String(input));
export const reportCategoryLabel = (category: string) =>
  category in recordCopy ? r(category as keyof typeof recordCopy) : category;
export function exactReportAmount(minor: bigint, currency: CurrencyCode) {
  const decimals = currencies[currency].decimals;
  const scale = 10n ** BigInt(decimals);
  const negative = minor < 0n;
  const absolute = negative ? -minor : minor;
  return `${negative ? "-" : ""}${absolute / scale}${decimals ? `.${(absolute % scale).toString().padStart(decimals, "0")}` : ""}`;
}
export function buildReport({
  vehicle,
  period,
  generatedAt,
  records,
}: {
  vehicle: ReportVehicle;
  period: InsightPeriod;
  generatedAt: string;
  records: ReportRecord[];
}) {
  const today = dateInZone(new Date(generatedAt), vehicle.timezone);
  const bounds = reportBounds(period, today);
  const ledger: LedgerRow[] = records
    .filter((row) => row.status !== "ARCHIVED")
    .map((row) => ({
      row,
      date: dateInZone(new Date(recordTimestamp(row)), vehicle.timezone),
    }))
    .filter(
      ({ date }) =>
        (!bounds.start || date >= bounds.start) &&
        (!bounds.end || date <= bounds.end),
    )
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        recordTimestamp(a.row).localeCompare(recordTimestamp(b.row)),
    )
    .map(({ row, date }) => ({
      date,
      type: row.kind,
      category:
        row.kind === "expenses"
          ? value(row.payload.category)
          : value(row.payload.energy_type),
      description: value(row.payload.title ?? row.payload.station_name),
      amount_minor: recordMinorAmount(row.payload),
      currency_code: recordCurrency(row.payload),
      quantity: row.kind === "fuel" ? value(row.payload.quantity) : "",
      quantity_unit: row.kind === "fuel" ? value(row.payload.unit) : "",
      km_reading: value(row.payload.km),
      hours_reading: value(row.payload.hours),
      payment_method: value(row.payload.payment_method),
    }));
  const summary = new Map<
    CurrencyCode,
    {
      fuel: bigint;
      expenses: bigint;
      count: number;
      categories: Map<string, bigint>;
    }
  >();
  for (const row of ledger) {
    const item = summary.get(row.currency_code) ?? {
      fuel: 0n,
      expenses: 0n,
      count: 0,
      categories: new Map<string, bigint>(),
    };
    const amount = BigInt(row.amount_minor);
    item.count += 1;
    if (row.type === "fuel") item.fuel += amount;
    else {
      item.expenses += amount;
      const category = row.category || "OTHER";
      item.categories.set(
        category,
        (item.categories.get(category) ?? 0n) + amount,
      );
    }
    summary.set(row.currency_code, item);
  }
  return {
    vehicle_name:
      vehicle.nickname || vehicle.model || t("reportSelectedVehicle"),
    timezone: vehicle.timezone,
    period: {
      selection: period,
      start_date: bounds.start,
      end_date: bounds.end,
    },
    generated_at: generatedAt,
    record_count: ledger.length,
    fuel_count: ledger.filter((row) => row.type === "fuel").length,
    expense_count: ledger.filter((row) => row.type === "expenses").length,
    summary_by_currency: [...summary.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([currency_code, item]) => ({
        currency_code,
        fuel_minor: item.fuel.toString(),
        expense_minor: item.expenses.toString(),
        total_minor: (item.fuel + item.expenses).toString(),
        record_count: item.count,
        categories: [...item.categories.entries()]
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([category, amount]) => ({
            category,
            amount_minor: amount.toString(),
          })),
      })),
    ledger,
  };
}
export type Report = ReturnType<typeof buildReport>;
