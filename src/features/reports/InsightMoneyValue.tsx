import { Text } from "react-native";
import { useTheme } from "@/src/lib/theme";

export function InsightMoneyValue({ value }: { value: string }) {
  const theme = useTheme();
  return (
    <Text
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={0.7}
      style={{
        color: theme.ink,
        fontSize: value.length > 13 ? 19 : 23,
        lineHeight: 32,
        fontWeight: "700",
        fontVariant: ["tabular-nums"],
        flexShrink: 1,
      }}
    >
      {value}
    </Text>
  );
}

export function InsightHeading({ title }: { title: string }) {
  const theme = useTheme();
  return (
    <Text
      accessibilityRole="header"
      style={{
        color: theme.ink,
        fontSize: 20,
        lineHeight: 28,
        fontWeight: "700",
      }}
    >
      {title}
    </Text>
  );
}
