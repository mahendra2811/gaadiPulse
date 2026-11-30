import { View } from "react-native";
import { AppText } from "@/src/components/ui";
import { SearchPickerField } from "@/src/components/ui/SearchPickerField";
import { localeOptions, t, type SupportedLocale } from "@/src/lib/i18n";

export function LocaleField({
  value,
  onChange,
  disabled,
}: {
  value: SupportedLocale;
  onChange: (value: SupportedLocale) => void;
  disabled: boolean;
}) {
  const prioritizedLocales = new Set(["en-IN", "hi-IN"]);
  const orderedLocales = [
    ...localeOptions.filter((option) => prioritizedLocales.has(option.code)),
    ...localeOptions.filter((option) => !prioritizedLocales.has(option.code)),
  ];
  const selected = orderedLocales.find((option) => option.code === value);
  return (
    <View style={{ gap: 6 }}>
      <SearchPickerField
        label={t("language")}
        value={value}
        valueLabel={
          selected ? `${selected.englishName} (${selected.nativeName})` : ""
        }
        options={orderedLocales.map(
          ({ code, englishName, nativeName, status }) => ({
            value: code,
            label: `${englishName} (${nativeName})`,
            detail: status === "partial" ? t("localeHint") : undefined,
          }),
        )}
        onChange={(next) => onChange(next as SupportedLocale)}
        disabled={disabled}
        searchLabel={t("languageSearch")}
        emptyLabel={t("languageNoResults")}
      />
      {selected?.status === "partial" && (
        <AppText muted>{t("localeHint")}</AppText>
      )}
    </View>
  );
}
