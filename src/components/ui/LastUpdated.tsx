import { Text } from "react-native";
import { useTheme } from "@/src/lib/theme";
import { lastUpdatedText } from "@/src/utils/dateDisplay";
import { useCurrentTime } from "@/src/hooks/useCurrentTime";

/** A compact refresh timestamp; server event timestamps are unchanged. */
export function LastUpdated({
  value,
  timezone,
  numberOfLines,
}: {
  value: number;
  timezone?: string;
  numberOfLines?: number;
}) {
  const colors = useTheme();
  const now = useCurrentTime();
  if (!value) return null;
  const label = lastUpdatedText(value, timezone, new Date(now));
  return (
    <Text
      numberOfLines={numberOfLines}
      style={{
        color: colors.muted,
        fontSize: 12,
        lineHeight: 17,
        flexShrink: numberOfLines ? 1 : undefined,
      }}
      accessibilityLabel={label}
    >
      {label}
    </Text>
  );
}
