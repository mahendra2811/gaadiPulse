import { formatDate, t } from "@/src/lib/i18n";

function calendarDayInZone(value: Date, timezone?: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(value);
  const part = (type: string) =>
    parts.find((item) => item.type === type)!.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

/** Relative calendar day is computed in the vehicle's time zone. */
export function lastUpdatedText(
  value: number,
  timezone?: string,
  now = new Date(),
) {
  const date = new Date(value);
  const today = calendarDayInZone(now, timezone);
  const yesterday = new Date(`${today}T12:00:00Z`);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const day = calendarDayInZone(date, timezone);
  const dayLabel =
    day === today
      ? t("today")
      : day === yesterday.toISOString().slice(0, 10)
        ? t("lastUpdatedYesterday")
        : formatDate(
            date,
            { day: "numeric", month: "short", year: "numeric" },
            timezone,
          );
  const time = formatDate(
    date,
    { hour: "numeric", minute: "2-digit" },
    timezone,
  );
  return t("lastUpdatedAt").replace("{time}", `${dayLabel} · ${time}`);
}

/** UI formatting only. Persisted and exported timestamps remain ISO instants. */
export function displayDateTime(
  value: string | undefined | null,
  timezone?: string,
) {
  if (!value) return { date: "—", time: "", zone: timezone };
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = new Date(dateOnly ? `${value}T12:00:00Z` : value);
  if (!Number.isFinite(date.getTime()))
    return { date: "—", time: "", zone: timezone };
  const zone = dateOnly ? "UTC" : timezone;
  try {
    return {
      date: formatDate(
        date,
        {
          day: "numeric",
          month: "short",
          year: "numeric",
        },
        zone,
      ),
      time: dateOnly
        ? ""
        : formatDate(
            date,
            {
              hour: "numeric",
              minute: "2-digit",
              hour12: true,
            },
            zone,
          ),
      zone,
    };
  } catch {
    return {
      date: formatDate(
        date,
        {
          day: "numeric",
          month: "short",
          year: "numeric",
        },
        "UTC",
      ),
      time: dateOnly
        ? ""
        : formatDate(
            date,
            {
              hour: "numeric",
              minute: "2-digit",
              hour12: true,
            },
            "UTC",
          ),
      zone: "UTC",
    };
  }
}
export function readableDateTime(
  value: string | undefined | null,
  timezone?: string,
) {
  const result = displayDateTime(value, timezone);
  return result.time ? `${result.date} · ${result.time}` : result.date;
}

/** Format a date-only calendar value without converting it through a local zone. */
export function formatCalendarDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return "—";
  const date = new Date(`${value}T12:00:00.000Z`);
  if (
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  )
    return "—";
  return formatDate(date, { day: "numeric", month: "short" }, "UTC");
}
