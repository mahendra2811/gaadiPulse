import { describe, expect, it } from "vitest";
import {
  aggregateAmounts,
  analyticsBucketForRange,
  boundsForRange,
  bucketForDate,
  compareValues,
  hasPendingInsightQuery,
  previousBounds,
  type InsightAggregateRow,
} from "@/src/features/reports/analytics";

describe("analytics ranges and comparisons", () => {
  it("builds local calendar ranges and preceding equivalent periods", () => {
    expect(boundsForRange("week", "2026-01-01")).toEqual({
      start: "2025-12-29",
      end: "2026-01-04",
    });
    expect(boundsForRange("month", "2024-02-10")).toEqual({
      start: "2024-02-01",
      end: "2024-02-29",
    });
    expect(boundsForRange("quarter", "2026-11-28")).toEqual({
      start: "2026-10-01",
      end: "2026-12-31",
    });
    expect(boundsForRange("week", "2026-01-01")).toEqual(
      expect.objectContaining({ start: "2025-12-29" }),
    );
  });

  it("groups quarters, weeks and ranges at the requested resolution", () => {
    expect(bucketForDate("2026-11-28", "quarter")).toBe("2026-Q4");
    expect(bucketForDate("2026-11-28", "week")).toBe("2026-11-23");
    expect(analyticsBucketForRange("month")).toBe("day");
    expect(analyticsBucketForRange("year")).toBe("month");
    expect(
      analyticsBucketForRange("custom", {
        start: "2026-01-01",
        end: "2026-06-15",
      }),
    ).toBe("week");
    expect(
      boundsForRange("custom", "2026-11-28", {
        start: "2026-10-01",
        end: "2026-10-15",
      }),
    ).toEqual({ start: "2026-10-01", end: "2026-10-15" });
  });

  it("avoids NaN and Infinity for empty comparison baselines", () => {
    expect(compareValues(120, 100)).toMatchObject({
      difference: 20,
      percentage: 20,
      direction: "up",
    });
    expect(compareValues(10, 0).percentage).toBeNull();
    expect(compareValues(0, 0)).toMatchObject({
      difference: 0,
      percentage: null,
      direction: "flat",
    });
  });

  it("does not wait on disabled detail queries", () => {
    expect(hasPendingInsightQuery("all", [false, true], true)).toBe(false);
    expect(hasPendingInsightQuery("month", [false, true], false)).toBe(false);
    expect(hasPendingInsightQuery("month", [true, false], true)).toBe(true);
  });

  it("compares incomplete calendar periods against matching elapsed dates", () => {
    expect(
      previousBounds(
        boundsForRange("month", "2026-11-28"),
        "2026-11-28",
        "month",
      ),
    ).toEqual({ start: "2026-10-01", end: "2026-10-28" });
    expect(
      previousBounds(
        boundsForRange("week", "2026-11-25"),
        "2026-11-25",
        "week",
      ),
    ).toEqual({ start: "2026-11-16", end: "2026-11-18" });
    expect(
      previousBounds(
        boundsForRange("year", "2024-02-29"),
        "2024-02-29",
        "year",
      ),
    ).toEqual({ start: "2023-01-01", end: "2023-02-28" });
  });

  it("does not combine currencies in totals", () => {
    const rows: InsightAggregateRow[] = [
      {
        record_type: "fuel",
        bucket: "2026-11-28",
        currency_code: "INR",
        amount_minor: "1000",
        record_count: 1,
        category: null,
        quantity_unit: "L",
        quantity: "2",
        unit_price_minor: "500",
      },
      {
        record_type: "expenses",
        bucket: "2026-11-28",
        currency_code: "USD",
        amount_minor: "900",
        record_count: 1,
        category: "SERVICE",
        quantity_unit: null,
        quantity: null,
        unit_price_minor: null,
      },
    ];
    expect(aggregateAmounts(rows, "INR")).toBe(1000);
  });
});
