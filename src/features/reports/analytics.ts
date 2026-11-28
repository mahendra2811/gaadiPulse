import { dateInZone, shiftDay } from "@/src/features/progress/schema";

export type InsightRange =
  | "today"
  | "yesterday"
  | "last7"
  | "last30"
  | "week"
  | "lastWeek"
  | "month"
  | "lastMonth"
  | "quarter"
  | "last3Months"
  | "last6Months"
  | "year"
  | "lastYear"
  | "all"
  | "custom";
export type AnalyticsBucket = "day" | "week" | "month" | "quarter" | "year";
export type DateBounds = { start: string | null; end: string | null };

function monthStart(date: string) {
  return `${date.slice(0, 7)}-01`;
}
function nextMonth(date: string, offset: number) {
  const value = new Date(`${monthStart(date)}T12:00:00Z`);
  value.setUTCMonth(value.getUTCMonth() + offset);
  return value.toISOString().slice(0, 10);
}
function monday(date: string) {
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
  return shiftDay(date, -((weekday + 6) % 7));
}

export function boundsForRange(
  range: InsightRange,
  today: string,
  custom?: DateBounds,
): DateBounds {
  if (range === "all") return { start: null, end: null };
  if (range === "custom") return custom ?? { start: null, end: null };
  if (range === "today") return { start: today, end: today };
  if (range === "yesterday")
    return { start: shiftDay(today, -1), end: shiftDay(today, -1) };
  if (range === "last7") return { start: shiftDay(today, -6), end: today };
  if (range === "last30") return { start: shiftDay(today, -29), end: today };
  if (range === "week") {
    const start = monday(today);
    return { start, end: shiftDay(start, 6) };
  }
  if (range === "lastWeek") {
    const end = shiftDay(monday(today), -1);
    return { start: shiftDay(end, -6), end };
  }
  if (range === "month") {
    const start = monthStart(today);
    return { start, end: shiftDay(nextMonth(start, 1), -1) };
  }
  if (range === "lastMonth") {
    const end = shiftDay(monthStart(today), -1);
    return { start: monthStart(end), end };
  }
  if (range === "quarter") {
    const quarterMonth = Math.floor((Number(today.slice(5, 7)) - 1) / 3) * 3;
    const start = `${today.slice(0, 4)}-${String(quarterMonth + 1).padStart(2, "0")}-01`;
    return { start, end: shiftDay(nextMonth(start, 3), -1) };
  }
  if (range === "last3Months" || range === "last6Months") {
    const count = range === "last3Months" ? 3 : 6;
    const start = nextMonth(monthStart(today), -count + 1);
    return { start, end: today };
  }
  if (range === "lastYear")
    return {
      start: `${Number(today.slice(0, 4)) - 1}-01-01`,
      end: `${Number(today.slice(0, 4)) - 1}-12-31`,
    };
  return {
    start: `${today.slice(0, 4)}-01-01`,
    end: `${today.slice(0, 4)}-12-31`,
  };
}

export function previousBounds(
  bounds: DateBounds,
  today?: string,
  range?: InsightRange,
): DateBounds {
  if (!bounds.start || !bounds.end) return { start: null, end: null };
  const currentEnd = today && bounds.end > today ? today : bounds.end;
  if (range === "today")
    return { start: shiftDay(currentEnd, -1), end: shiftDay(currentEnd, -1) };
  if (range === "yesterday")
    return { start: shiftDay(currentEnd, -1), end: shiftDay(currentEnd, -1) };
  if (range === "week") {
    return { start: shiftDay(bounds.start, -7), end: shiftDay(currentEnd, -7) };
  }
  if (range === "month" || range === "lastMonth") {
    const start = nextMonth(monthStart(bounds.start), -1);
    const requestedDay =
      range === "month" && today
        ? Number(currentEnd.slice(8, 10))
        : Number(bounds.end.slice(8, 10));
    const previousMonthEnd = shiftDay(nextMonth(start, 1), -1);
    const end = `${start.slice(0, 7)}-${String(Math.min(requestedDay, Number(previousMonthEnd.slice(8, 10)))).padStart(2, "0")}`;
    return { start, end };
  }
  if (range === "year" || range === "lastYear") {
    const year = Number(bounds.start.slice(0, 4)) - 1;
    const start = `${year}-01-01`;
    if (range === "lastYear") return { start, end: `${year}-12-31` };
    const month = Number(currentEnd.slice(5, 7));
    const day = Number(currentEnd.slice(8, 10));
    const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
    return {
      start,
      end: `${year}-${String(month).padStart(2, "0")}-${String(Math.min(day, lastDay)).padStart(2, "0")}`,
    };
  }
  if (range === "quarter") {
    const start = nextMonth(bounds.start, -3);
    const elapsed = Math.max(
      0,
      Math.round(
        (Date.parse(`${currentEnd}T00:00:00Z`) -
          Date.parse(`${bounds.start}T00:00:00Z`)) /
          86_400_000,
      ),
    );
    const quarterEnd = shiftDay(nextMonth(start, 3), -1);
    const end = shiftDay(
      start,
      Math.min(
        elapsed,
        Math.round(
          (Date.parse(`${quarterEnd}T00:00:00Z`) -
            Date.parse(`${start}T00:00:00Z`)) /
            86_400_000,
        ),
      ),
    );
    return { start, end };
  }
  if (range === "last3Months" || range === "last6Months") {
    const months = range === "last3Months" ? 3 : 6;
    const end = shiftDay(bounds.start, -1);
    return { start: nextMonth(monthStart(end), -months + 1), end };
  }
  const span = Math.max(
    1,
    Math.round(
      (Date.parse(`${currentEnd}T00:00:00Z`) -
        Date.parse(`${bounds.start}T00:00:00Z`)) /
        86_400_000,
    ) + 1,
  );
  const end = shiftDay(bounds.start, -1);
  return { start: shiftDay(end, -(span - 1)), end };
}

export function bucketForDate(date: string, bucket: AnalyticsBucket): string {
  if (bucket === "year") return date.slice(0, 4);
  if (bucket === "month") return date.slice(0, 7);
  if (bucket === "quarter") {
    const quarter = Math.floor((Number(date.slice(5, 7)) - 1) / 3) + 1;
    return `${date.slice(0, 4)}-Q${quarter}`;
  }
  if (bucket === "week") return monday(date);
  return date;
}

export function analyticsBucketForRange(
  range: InsightRange,
  custom?: DateBounds,
): AnalyticsBucket {
  if (
    [
      "today",
      "yesterday",
      "last7",
      "last30",
      "week",
      "lastWeek",
      "month",
      "lastMonth",
    ].includes(range)
  )
    return "day";
  if (["quarter", "last3Months", "last6Months"].includes(range)) return "week";
  if (["year", "lastYear"].includes(range)) return "month";
  if (range === "custom" && custom?.start && custom.end) {
    const days = Math.max(
      1,
      (Date.parse(`${custom.end}T00:00:00Z`) -
        Date.parse(`${custom.start}T00:00:00Z`)) /
        86_400_000 +
        1,
    );
    return days <= 31
      ? "day"
      : days <= 180
        ? "week"
        : days <= 1095
          ? "month"
          : "year";
  }
  return range === "custom" ? "day" : "year";
}

export function localToday(timeZone: string, now = new Date()) {
  return dateInZone(now, timeZone);
}

export type InsightAggregateRow = {
  record_type: "fuel" | "expenses";
  bucket: string;
  currency_code: string;
  amount_minor: string | number;
  record_count: number;
  category: string | null;
  quantity_unit: "L" | "KG" | "KWH" | null;
  quantity: string | number | null;
  unit_price_minor: string | number | null;
};

export function hasPendingInsightQuery(
  range: InsightRange,
  pending: readonly boolean[],
  enabled: boolean,
) {
  return (
    enabled &&
    pending.some(
      (isPending, index) => (index === 0 || range !== "all") && isPending,
    )
  );
}

export function compareValues(current: number, previous: number) {
  const difference = current - previous;
  const percentage = previous > 0 ? (difference / previous) * 100 : null;
  return {
    difference,
    percentage:
      percentage !== null && Number.isFinite(percentage) ? percentage : null,
    direction: difference > 0 ? "up" : difference < 0 ? "down" : "flat",
  } as const;
}

export function aggregateAmounts(
  rows: InsightAggregateRow[],
  currency: string,
) {
  return sumMinorUnits(
    rows
      .filter((row) => row.currency_code === currency)
      .map((row) => row.amount_minor),
  );
}

export function sumMinorUnits(values: (string | number)[]) {
  let total = 0n;
  try {
    for (const value of values) total += BigInt(value);
  } catch {
    throw new Error("INSIGHTS_AMOUNT_INVALID");
  }
  if (
    total > BigInt(Number.MAX_SAFE_INTEGER) ||
    total < BigInt(Number.MIN_SAFE_INTEGER)
  )
    throw new Error("INSIGHTS_TOTAL_OUT_OF_RANGE");
  return Number(total);
}
