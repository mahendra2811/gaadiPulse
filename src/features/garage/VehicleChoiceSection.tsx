import { AppText } from "@/src/components/ui";
import { View } from "react-native";
import { VehicleChoiceGrid } from "./VehicleChoiceGrid";
import type { ImageSourcePropType } from "react-native";

type VehicleChoice = { id: string; label: string; image: ImageSourcePropType };

/** Shared illustrated option section for category and subtype choices. */
export function VehicleChoiceSection({
  options,
  value,
  onChange,
  onDoublePress,
  disabled = false,
  compact = false,
  title,
  caption,
}: {
  options: VehicleChoice[];
  value: string;
  onChange: (id: string) => void;
  onDoublePress?: (id: string) => void;
  disabled?: boolean;
  compact?: boolean;
  title?: string;
  caption?: string;
}) {
  return (
    <View style={{ gap: 8 }}>
      {title ? <AppText large>{title}</AppText> : null}
      <VehicleChoiceGrid
        options={options}
        value={value}
        onChange={onChange}
        onDoublePress={onDoublePress}
        disabled={disabled}
        compact={compact}
      />
      {caption ? <AppText muted>{caption}</AppText> : null}
    </View>
  );
}
