import { describe, expect, it } from "vitest";
import {
  buildReport,
  exactReportAmount,
  reportBounds,
  type ReportRecord,
} from "@/src/features/reports/reportData";
import { reportCsv } from "@/src/features/reports/csv";
import { reportHtml } from "@/src/features/reports/reportHtml";

const vehicle = {
  nickname: "<Truck>",
  timezone: "Asia/Kolkata",
  model: "Truck",
};
const row = (
  id: string,
  kind: ReportRecord["kind"],
  event: string,
  payload: Record<string, unknown> = {},
): ReportRecord => ({
  id,
  kind,
  vehicle_id: "vehicle-private",
  created_by: "creator-private",
  revision: 1,
  status: "ACTIVE",
  created_at: event,
  updated_at: event,
  payload: { event_at: event, ...payload },
});
const entries = [
  row("fuel-private", "fuel", "2026-04-02T09:00:00Z", {
    energy_type: "DIESEL",
    amount_paise: 10001,
    quantity: "10.5",
    unit: "L",
    km: 300,
    payment_method: "CASH",
    secret: "hidden",
  }),
  row("expense-private", "expenses", "2026-04-05T09:00:00Z", {
    title: "=unsafe",
    category: "SERVICE",
    amount_paise: 5000,
    currency_code: "INR",
    notes: "<script>",
  }),
  row("other-currency", "expenses", "2026-04-06T09:00:00Z", {
    title: "Repair",
    category: "REPAIR",
    amount_minor: 1234,
    currency_code: "KWD",
  }),
  row("future", "expenses", "2026-05-01T09:00:00Z", { amount_paise: 100000 }),
];
const sample = () =>
  buildReport({
    vehicle,
    period: "month",
    generatedAt: "2026-04-10T00:00:00Z",
    records: entries,
  });

describe("customer report", () => {
  it("uses bounded vehicle-local periods", () => {
    expect(reportBounds("week", "2026-01-01")).toEqual({
      start: "2025-12-29",
      end: "2026-01-04",
    });
    expect(reportBounds("month", "2024-02-10").end).toBe("2024-02-29");
    expect(reportBounds("all", "2024-02-10")).toEqual({
      start: null,
      end: null,
    });
  });
  it("keeps each currency and record type exact without unrelated data", () => {
    const report = sample();
    expect(report.record_count).toBe(3);
    expect(report.summary_by_currency).toEqual([
      {
        currency_code: "INR",
        fuel_minor: "10001",
        expense_minor: "5000",
        total_minor: "15001",
        record_count: 2,
        categories: [{ category: "SERVICE", amount_minor: "5000" }],
      },
      {
        currency_code: "KWD",
        fuel_minor: "0",
        expense_minor: "1234",
        total_minor: "1234",
        record_count: 1,
        categories: [{ category: "REPAIR", amount_minor: "1234" }],
      },
    ]);
    expect(exactReportAmount(1234n, "KWD")).toBe("1.234");
    expect(exactReportAmount(1234n, "JPY")).toBe("1234");
    expect(JSON.stringify(report)).not.toMatch(
      /fuel-private|creator-private|secret|revision|fuel_intervals|meter_observations/,
    );
  });
  it("exports a rectangular ledger with exact amounts and safe cells", () => {
    const csv = reportCsv(sample());
    const lines = csv.split("\r\n");
    expect(lines).toHaveLength(4);
    expect(lines.map((line) => (line.match(/","/g) ?? []).length)).toEqual([
      10, 10, 10, 10,
    ]);
    expect(csv).toContain('"100.01"');
    expect(csv).toContain('"1.234"');
    expect(csv).toContain('"\'=unsafe"');
    expect(csv).not.toMatch(
      /fuel-private|creator-private|secret|revision|payload|status/,
    );
    const refund = buildReport({
      vehicle,
      period: "month",
      generatedAt: "2026-04-10T00:00:00Z",
      records: [
        row("refund", "expenses", "2026-04-05T09:00:00Z", {
          amount_minor: -125,
          category: "OTHER",
        }),
      ],
    });
    expect(reportCsv(refund)).toContain('"-1.25"');
    expect(reportCsv(refund)).not.toContain('"\'-1.25"');
  });
  it("prints only a readable summary and handles an empty period", () => {
    const html = reportHtml(sample());
    expect(html).toContain("&lt;Truck&gt;");
    expect(html).toContain("150.01");
    expect(html).toContain("1.234");
    expect(html).not.toMatch(
      /<script>|fuel-private|creator-private|payload|meter_observations/,
    );
    const empty = buildReport({
      vehicle,
      period: "week",
      generatedAt: "2026-06-10T00:00:00Z",
      records: entries,
    });
    expect(empty.record_count).toBe(0);
    expect(reportHtml(empty)).toContain("None in this period");
  });
});
