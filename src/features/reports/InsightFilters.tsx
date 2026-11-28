import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { AppButton, AppText } from "@/src/components/ui";
import { Popup } from "@/src/components/ui/Popup";
import { DatePickerField } from "@/src/components/ui/DatePickerField";
import { FilterChips } from "@/src/components/ui/FilterChips";
import { useTheme } from "@/src/lib/theme";
import { t } from "@/src/lib/i18n";
import type { DateBounds, InsightRange } from "./analytics";

const ranges: { id: InsightRange; label: string }[] = [
  { id: "today", label: "insightsToday" },
  { id: "yesterday", label: "insightsYesterday" },
  { id: "last7", label: "insightsLast7" },
  { id: "last30", label: "insightsLast30" },
  { id: "week", label: "reportThisWeek" },
  { id: "lastWeek", label: "insightsLastWeek" },
  { id: "month", label: "reportThisMonth" },
  { id: "lastMonth", label: "insightsLastMonth" },
  { id: "quarter", label: "insightsThisQuarter" },
  { id: "last3Months", label: "insightsLast3Months" },
  { id: "last6Months", label: "insightsLast6Months" },
  { id: "year", label: "reportThisYear" },
  { id: "lastYear", label: "insightsLastYear" },
  { id: "all", label: "reportAllTime" },
];

export function InsightFilters({
  value,
  customBounds,
  latestDate,
  onChange,
}: {
  value: InsightRange;
  customBounds: DateBounds | null;
  latestDate: string;
  onChange: (range: InsightRange, bounds?: DateBounds) => void;
}) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState(customBounds?.start ?? "");
  const [end, setEnd] = useState(customBounds?.end ?? "");
  const [validationError, setValidationError] = useState("");
  const quick = [
    "last7",
    "last30",
    "month",
    "quarter",
    "year",
    "all",
  ] as InsightRange[];
  const activeLabel =
    value === "custom"
      ? `${customBounds?.start ?? ""} – ${customBounds?.end ?? ""}`
      : t(
          (ranges.find((item) => item.id === value)?.label ??
            "reportThisMonth") as never,
        );
  const applyCustom = () => {
    if (!start || !end || start > end || end > latestDate) {
      setValidationError(t("insightsInvalidDateRange"));
      return;
    }
    setValidationError("");
    onChange("custom", { start, end });
    setOpen(false);
  };
  return (
    <View style={{ gap: 8 }}>
      <FilterChips
        items={quick.map((id) => ({
          id,
          label: t(
            (ranges.find((item) => item.id === id)?.label ??
              "reportThisMonth") as never,
          ),
        }))}
        value={quick.includes(value) ? value : ""}
        onChange={(next) => onChange(next as InsightRange)}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t("insightsDateRange")}: ${activeLabel}`}
        onPress={() => setOpen(true)}
        style={({ pressed }) => ({
          minHeight: 52,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: theme.line,
          backgroundColor: theme.surface,
          paddingHorizontal: 14,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          opacity: pressed ? 0.75 : 1,
        })}
      >
        <Text style={{ color: theme.ink, fontSize: 15, fontWeight: "600" }}>
          {t("insightsDateRange")}: {activeLabel}
        </Text>
        <Text style={{ color: theme.primary, fontSize: 20 }}>⌄</Text>
      </Pressable>
      <Popup
        visible={open}
        onClose={() => setOpen(false)}
        title={t("insightsDateRange")}
      >
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {ranges.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityState={{ selected: value === item.id }}
              onPress={() => {
                onChange(item.id);
                setOpen(false);
              }}
              style={{
                minHeight: 52,
                minWidth: "30%",
                flexGrow: 1,
                paddingHorizontal: 10,
                justifyContent: "center",
                alignItems: "center",
                borderRadius: 13,
                borderWidth: 1,
                borderColor: value === item.id ? theme.primary : theme.line,
                backgroundColor:
                  value === item.id ? theme.primary : theme.surface,
              }}
            >
              <Text
                style={{
                  color: value === item.id ? theme.background : theme.ink,
                  fontSize: 14,
                  fontWeight: "600",
                  textAlign: "center",
                }}
              >
                {t(item.label as never)}
              </Text>
            </Pressable>
          ))}
        </View>
        <AppText large>{t("insightsCustomRange")}</AppText>
        <DatePickerField
          value={start}
          onChange={setStart}
          mode="date"
          label={t("insightsStartDate")}
          allowFuture={false}
        />
        <DatePickerField
          value={end}
          onChange={setEnd}
          mode="date"
          label={t("insightsEndDate")}
          allowFuture={false}
          minimumDate={start ? new Date(`${start}T12:00:00`) : undefined}
        />
        {validationError ? <AppText muted>{validationError}</AppText> : null}
        <AppButton label={t("insightsApplyFilters")} onPress={applyCustom} />
        <AppButton
          secondary
          label={t("cancel")}
          onPress={() => setOpen(false)}
        />
      </Popup>
    </View>
  );
}
