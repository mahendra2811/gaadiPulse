import { z } from "zod";
import { client } from "@/src/lib/supabase";
import { listRecords } from "@/src/features/records/api";
import {
  bucketForDate,
  type AnalyticsBucket,
  type InsightAggregateRow,
} from "./analytics";
import { dateInZone, shiftDay } from "@/src/features/progress/schema";
import { localToday } from "./analytics";
import { DEVELOPMENT_USER } from "@/src/features/development/repository";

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

const scopedAggregateSchema = z.array(
  z.object({
    vehicle_id: z.string().uuid(),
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

export type ScopedInsightAggregateRow = z.infer<
  typeof scopedAggregateSchema
>[number];
export type InsightCreator = { id: string; name: string };
export type DocumentInsightSummary = {
  vehicle_id: string;
  total_count: number;
  upcoming_count: number;
  overdue_count: number;
  without_expiry_count: number;
};

const creatorSchema = z.array(
  z.object({ creator_id: z.string().uuid(), display_name: z.string() }),
);
const documentSummarySchema = z.array(
  z.object({
    vehicle_id: z.string().uuid(),
    total_count: z.number().int().nonnegative(),
    upcoming_count: z.number().int().nonnegative(),
    overdue_count: z.number().int().nonnegative(),
    without_expiry_count: z.number().int().nonnegative(),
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

export async function fetchScopedInsightAggregate({
  user,
  vehicles,
  development,
  start,
  end,
  bucket,
  timeZones,
  creator,
  recordType,
  category,
  signal,
}: {
  user: string;
  vehicles: string[];
  development: boolean;
  start: string | null;
  end: string | null;
  bucket: "day" | "week" | "month" | "quarter" | "year";
  timeZones: Record<string, string>;
  creator?: string | null;
  recordType?: "fuel" | "expenses" | null;
  category?: string | null;
  signal?: AbortSignal;
}): Promise<ScopedInsightAggregateRow[]> {
  if (vehicles.length === 0 || vehicles.length > 10)
    throw new Error("INVALID_VEHICLE_FILTER");
  if (development) {
    const all = await Promise.all(
      vehicles.map(async (vehicle) => {
        const types = recordType
          ? [recordType]
          : (["fuel", "expenses"] as const);
        const recordsByType = await Promise.all(
          types.map((type) => listRecords(user, vehicle, type, true, signal)),
        );
        const result: ScopedInsightAggregateRow[] = [];
        types.forEach((type, typeIndex) => {
          const grouped = new Map<string, ScopedInsightAggregateRow>();
          for (const record of recordsByType[typeIndex] ?? []) {
            if (record.status === "ARCHIVED") continue;
            if (creator && record.created_by !== creator) continue;
            const date = dateInZone(
              new Date(String(record.payload.event_at ?? record.created_at)),
              timeZones[vehicle] ?? "Asia/Kolkata",
            );
            if ((start && date < start) || (end && date > end)) continue;
            const categoryValue =
              type === "expenses"
                ? String(record.payload.category ?? "OTHER")
                : null;
            if (category && categoryValue !== category) continue;
            const unit =
              type === "fuel"
                ? (String(record.payload.unit ?? "L") as "L" | "KG" | "KWH")
                : null;
            const currency = String(record.payload.currency_code ?? "INR");
            const period = bucketForDate(date, bucket as AnalyticsBucket);
            const key = [
              vehicle,
              type,
              period,
              currency,
              categoryValue ?? "",
              unit ?? "",
            ].join("|");
            const amount = Number(
              record.payload.amount_minor ?? record.payload.amount_paise ?? 0,
            );
            const quantity = Number(record.payload.quantity ?? 0);
            const previous = grouped.get(key);
            if (previous) {
              previous.amount_minor = Number(previous.amount_minor) + amount;
              previous.record_count += 1;
              previous.quantity = Number(previous.quantity ?? 0) + quantity;
              if (unit && Number(previous.quantity) > 0)
                previous.unit_price_minor =
                  Number(previous.amount_minor) / Number(previous.quantity);
            } else {
              grouped.set(key, {
                vehicle_id: vehicle,
                record_type: type,
                bucket: period,
                currency_code: currency,
                amount_minor: amount,
                record_count: 1,
                category: categoryValue,
                quantity_unit: unit,
                quantity: unit ? quantity : null,
                unit_price_minor:
                  unit && quantity > 0 ? amount / quantity : null,
              });
            }
          }
          result.push(...grouped.values());
        });
        return result;
      }),
    );
    return all.flat();
  }
  let request = client().rpc("insights_aggregate_scoped", {
    p_vehicles: vehicles,
    p_start: start,
    p_end: end,
    p_bucket: bucket,
    p_creator: creator ?? null,
    p_record_type: recordType ?? null,
    p_category: category ?? null,
  });
  if (signal && "abortSignal" in request) request = request.abortSignal(signal);
  const { data, error } = await request;
  if (error) throw new Error(error.message);
  return scopedAggregateSchema.parse(data);
}

export async function fetchInsightCreators(
  user: string,
  vehicles: string[],
  development: boolean,
  signal?: AbortSignal,
): Promise<InsightCreator[]> {
  if (vehicles.length === 0 || vehicles.length > 10)
    throw new Error("INVALID_VEHICLE_FILTER");
  if (development) return [{ id: user, name: "Demo user" }];
  let request = client().rpc("insights_creators", { p_vehicles: vehicles });
  if (signal && "abortSignal" in request) request = request.abortSignal(signal);
  const { data, error } = await request;
  if (error) throw new Error(error.message);
  return creatorSchema.parse(data).map((row) => ({
    id: row.creator_id,
    name: row.display_name,
  }));
}

export async function fetchDocumentInsightSummary(
  vehicles: string[],
  development: boolean,
  signal?: AbortSignal,
  timeZones: Record<string, string> = {},
): Promise<DocumentInsightSummary[]> {
  if (vehicles.length === 0 || vehicles.length > 10)
    throw new Error("INVALID_VEHICLE_FILTER");
  if (development) {
    return Promise.all(
      vehicles.map(async (vehicle) => {
        const zone = timeZones[vehicle] ?? "Asia/Kolkata";
        const today = localToday(zone);
        const records = await listRecords(
          DEVELOPMENT_USER,
          vehicle,
          "documents",
          true,
          signal,
        );
        const active = records.filter((record) => record.status !== "ARCHIVED");
        let upcoming = 0;
        let overdue = 0;
        let withoutExpiry = 0;
        for (const record of active) {
          const dueAt = String(record.payload.due_at ?? "");
          if (!dueAt) {
            withoutExpiry += 1;
            continue;
          }
          const dueDate = dateInZone(new Date(dueAt), zone);
          if (dueDate < today) overdue += 1;
          else if (dueDate <= shiftDay(today, 30)) upcoming += 1;
        }
        return {
          vehicle_id: vehicle,
          total_count: active.length,
          upcoming_count: upcoming,
          overdue_count: overdue,
          without_expiry_count: withoutExpiry,
        };
      }),
    );
  }
  let request = client().rpc("insights_document_summary", {
    p_vehicles: vehicles,
  });
  if (signal && "abortSignal" in request) request = request.abortSignal(signal);
  const { data, error } = await request;
  if (error) throw new Error(error.message);
  return documentSummarySchema.parse(data);
}
