import { z } from "zod";
import { client } from "@/src/lib/supabase";
import { listRecords } from "@/src/features/records/api";
import {
  bucketForDate,
  type AnalyticsBucket,
  type InsightAggregateRow,
} from "./analytics";
import { dateInZone } from "@/src/features/progress/schema";

const aggregateSchema = z.array(
  z.object({
    record_type: z.enum(["fuel", "expenses"]),
    bucket: z.string(),
    currency_code: z.string().length(3),
    amount_minor: z.union([z.string(), z.number()]),
    record_count: z.number().int().nonnegative(),
    category: z.string().nullable(),
    quantity_unit: z.enum(["L", "KG", "KWH"]).nullable(),
    quantity: z.union([z.string(), z.number()]).nullable(),
    unit_price_minor: z.union([z.string(), z.number()]).nullable(),
  }),
);

export async function fetchInsightAggregate({
  user,
  vehicle,
  development,
  start,
  end,
  bucket,
  timeZone,
  signal,
}: {
  user: string;
  vehicle: string;
  development: boolean;
  start: string | null;
  end: string | null;
  bucket: "day" | "week" | "month" | "quarter" | "year";
  timeZone: string;
  signal?: AbortSignal;
}): Promise<InsightAggregateRow[]> {
  if (development) {
    const [fuel, expenses] = await Promise.all([
      listRecords(user, vehicle, "fuel", true, signal),
      listRecords(user, vehicle, "expenses", true, signal),
    ]);
    const rows: InsightAggregateRow[] = [];
    for (const [recordType, records] of [
      ["fuel", fuel],
      ["expenses", expenses],
    ] as const) {
      const grouped = new Map<string, InsightAggregateRow>();
      for (const record of records) {
        if (record.status === "ARCHIVED") continue;
        const date = dateInZone(
          new Date(String(record.payload.event_at ?? record.created_at)),
          timeZone,
        );
        if ((start && date < start) || (end && date > end)) continue;
        const bucketKey = bucketForDate(date, bucket as AnalyticsBucket);
        const currency = String(record.payload.currency_code ?? "INR");
        const category =
          recordType === "expenses"
            ? String(record.payload.category ?? "OTHER")
            : null;
        const unit =
          recordType === "fuel"
            ? (String(record.payload.unit ?? "L") as "L" | "KG" | "KWH")
            : null;
        const key = [bucketKey, currency, category ?? "", unit ?? ""].join("|");
        const amount = Number(
          record.payload.amount_minor ?? record.payload.amount_paise ?? 0,
        );
        const existing = grouped.get(key);
        if (existing) {
          existing.amount_minor = Number(existing.amount_minor) + amount;
          existing.record_count += 1;
          if (unit)
            existing.quantity =
              Number(existing.quantity ?? 0) +
              Number(record.payload.quantity ?? 0);
        } else {
          grouped.set(key, {
            record_type: recordType,
            bucket: bucketKey,
            currency_code: currency,
            amount_minor: amount,
            record_count: 1,
            category,
            quantity_unit: unit,
            quantity: unit ? Number(record.payload.quantity ?? 0) : null,
            unit_price_minor: unit
              ? Number(
                  record.payload.unit_price_minor ??
                    record.payload.unit_price_paise ??
                    0,
                )
              : null,
          });
        }
      }
      rows.push(...grouped.values());
    }
    return rows;
  }
  let request = client().rpc("insights_aggregate", {
    p_vehicle: vehicle,
    p_start: start,
    p_end: end,
    p_bucket: bucket,
  });
  if (signal && "abortSignal" in request) request = request.abortSignal(signal);
  const { data, error } = await request;
  if (error) throw new Error(error.message);
  return aggregateSchema.parse(data);
}
