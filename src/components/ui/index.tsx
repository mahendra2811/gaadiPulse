import { Popup } from "./Popup";
import { ConnectivityNotice } from "./ConnectivityNotice";
import { ScreenBanner, type ScreenBannerName } from "./ScreenBanner";
import {
  isNumericDraft,
  type NumericInputOptions,
} from "@/src/utils/formInput";
import { ToastHost } from "./ToastHost";
import { showToast, type ToastType } from "@/src/lib/toast";
import { usePathname } from "expo-router";
import {
  FloatingNavigation,
  hasBrowseNavigation,
} from "@/src/components/navigation/FloatingNavigation";
import { PageHeader } from "@/src/components/navigation/PageHeader";
import { readableError } from "@/src/lib/errors";
import React, {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
  type TextInputProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { palettes, useTheme } from "@/src/lib/theme";
import { t, type TranslationKey } from "@/src/lib/i18n";
import Ionicons from "@expo/vector-icons/Ionicons";
export type { ToastType } from "@/src/lib/toast";
export function AppText({
  children,
  large = false,
  muted = false,
}: {
  children: ReactNode;
  large?: boolean;
  muted?: boolean;
}) {
  const c = useTheme();
  return (
    <Text
      style={{
        color: muted ? c.muted : c.ink,
        fontSize: large ? 28 : 16,
        lineHeight: large ? 46 : 26,
        fontWeight: large ? "700" : "400",
        flexShrink: 1,
      }}
    >
      {children}
    </Text>
  );
}
export function AppButton({
  label,
  onPress,
  disabled = false,
  secondary = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
}) {
  const c = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 56,
        borderRadius: 16,
        padding: 14,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: secondary ? c.surface : c.primary,
        borderWidth: 1,
        borderColor: c.primary,
        opacity: disabled ? 0.45 : pressed ? 0.7 : 1,
      })}
    >
      <Text
        style={{
          fontSize: 16,
          lineHeight: 26,
          fontWeight: "600",
          color: secondary ? c.primary : c.background,
          textAlign: "center",
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
export function InputField({
  label,
  error,
  required,
  optional,
  numeric,
  ...props
}: TextInputProps & {
  label: string;
  error?: string;
  required?: boolean;
  optional?: boolean;
  numeric?: NumericInputOptions;
}) {
  const c = useTheme();
  const [inputError, setInputError] = useState(false);
  const numericOptions =
    numeric ??
    (["number-pad", "numeric", "decimal-pad"].includes(props.keyboardType ?? "")
      ? { scale: props.keyboardType === "number-pad" ? 0 : 3 }
      : undefined);
  const validationError = error || (inputError ? t("numericOnly") : undefined);
  return (
    <View style={{ gap: 6 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 6,
        }}
      >
        <AppText>{label}</AppText>
        {required ? (
          <Text style={{ color: c.danger, fontSize: 12 }}>*</Text>
        ) : optional ? (
          <Text style={{ color: c.muted, fontSize: 11 }}>
            {t("optionalField")}
          </Text>
        ) : null}
      </View>
      <TextInput
        accessibilityLabel={`${label}${required ? `, ${t("requiredField")}` : optional ? `, ${t("optionalField")}` : ""}`}
        placeholderTextColor={c.muted}
        {...props}
        onChangeText={(value) => {
          if (numericOptions && !isNumericDraft(value, numericOptions)) {
            setInputError(true);
            return;
          }
          setInputError(false);
          props.onChangeText?.(value);
        }}
        style={{
          minHeight: 56,
          borderWidth: 1,
          borderColor: validationError ? c.danger : c.line,
          borderRadius: 14,
          padding: 14,
          fontSize: 16,
          lineHeight: 26,
          color: c.ink,
          backgroundColor: c.surface,
        }}
      />
      {validationError && (
        <Text accessibilityRole="alert" style={{ color: c.danger }}>
          {validationError}
        </Text>
      )}
    </View>
  );
}
export function Card({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const c = useTheme();
  return (
    <View
      style={[
        {
          padding: 20,
          gap: 12,
          borderRadius: 20,
          backgroundColor: c.surface,
          borderWidth: 1,
          borderColor: c.line,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
export function LoadingLine({
  loading,
  progress,
}: {
  loading: boolean;
  progress?: number;
}) {
  const c = useTheme();
  const [reduced, setReduced] = useState(true);
  const [width, setWidth] = useState(0);
  const [position] = useState(() => new Animated.Value(0));
  React.useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduced);
    const sub = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduced,
    );
    return () => sub.remove();
  }, []);
  React.useEffect(() => {
    if (!loading || reduced || progress !== undefined) return;
    position.setValue(0);
    const animation = Animated.loop(
      Animated.timing(position, {
        toValue: 1,
        duration: 1100,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    animation.start();
    return () => animation.stop();
  }, [loading, reduced, progress, position]);
  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ height: 3, overflow: "hidden" }}
    >
      {loading && (
        <Animated.View
          accessibilityRole="progressbar"
          accessibilityLabel={t("loading")}
          accessibilityValue={
            progress === undefined
              ? undefined
              : { min: 0, max: 100, now: Math.round(progress * 100) }
          }
          style={{
            height: 3,
            backgroundColor: c.accent,
            width:
              progress === undefined
                ? reduced
                  ? "100%"
                  : "35%"
                : `${Math.max(0, Math.min(1, progress)) * 100}%`,
            transform:
              progress === undefined && !reduced
                ? [
                    {
                      translateX: position.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-width * 0.35, width],
                      }),
                    },
                  ]
                : [],
          }}
        />
      )}
    </View>
  );
}
export function Screen({
  title,
  children,
  loading = false,
  action,
  onBack,
  compact = false,
  contentKey,
  banner,
  onRefresh,
  refreshing = false,
  scrollable = true,
}: {
  title: string;
  children: ReactNode;
  loading?: boolean;
  action?: ReactNode;
  onBack?: () => void;
  compact?: boolean;
  contentKey?: string | number;
  banner?: ScreenBannerName;
  onRefresh?: () => void;
  refreshing?: boolean;
  scrollable?: boolean;
}) {
  const c = useTheme();
  const path = usePathname();
  const inset = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const showNavigation = !action && hasBrowseNavigation(path);
  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={{ flex: 1, backgroundColor: c.background }}
    >
      <PageHeader title={title} onBack={onBack} />
      <LoadingLine loading={loading} />
      <ConnectivityNotice />
      <KeyboardAvoidingView
        style={{ flex: 1, minHeight: 0 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {scrollable ? (
          <ScrollView
            key={contentKey}
            style={{ flex: 1, minHeight: 0 }}
            keyboardShouldPersistTaps="handled"
            refreshControl={
              onRefresh ? (
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
              ) : undefined
            }
            contentContainerStyle={{
              padding: compact ? 16 : 20,
              gap: compact ? 12 : 18,
              paddingBottom: action
                ? 24
                : Math.max(140, inset.bottom + 104 * fontScale),
            }}
          >
            {children}
            {banner ? <ScreenBanner name={banner} /> : null}
          </ScrollView>
        ) : (
          <View
            key={contentKey}
            style={{
              flex: 1,
              minHeight: 0,
              padding: compact ? 16 : 20,
              paddingBottom: action
                ? 24
                : Math.max(140, inset.bottom + 104 * fontScale),
            }}
          >
            {children}
            {banner ? <ScreenBanner name={banner} /> : null}
          </View>
        )}
        {action && (
          <SafeAreaView
            edges={["bottom"]}
            style={{
              backgroundColor: c.background,
              flexShrink: 0,
              padding: 16,
              borderTopWidth: 1,
              borderColor: c.line,
            }}
          >
            {action}
          </SafeAreaView>
        )}
      </KeyboardAvoidingView>
      {showNavigation && <FloatingNavigation />}
    </SafeAreaView>
  );
}
const emptyVisuals = {
  garage: {
    icon: "car-sport-outline",
    color: "#087565",
    background: "#D9F5EB",
  },
  fuel: { icon: "water-outline", color: "#3157BF", background: "#E5ECFF" },
  charging: { icon: "flash-outline", color: "#087565", background: "#D9F5EB" },
  expenses: {
    icon: "receipt-outline",
    color: "#9B5A0A",
    background: "#FFF0D1",
  },
  meters: {
    icon: "speedometer-outline",
    color: "#087B91",
    background: "#DDF5FA",
  },
  documents: {
    icon: "document-text-outline",
    color: "#78501E",
    background: "#FFF0D1",
  },
  reminders: {
    icon: "notifications-outline",
    color: "#B44752",
    background: "#FFE7E8",
  },
  progress: {
    icon: "checkbox-outline",
    color: "#7750B7",
    background: "#F0E7FF",
  },
  search: { icon: "search-outline", color: "#3157BF", background: "#E5ECFF" },
  offline: {
    icon: "cloud-offline-outline",
    color: "#3157BF",
    background: "#E5ECFF",
  },
  error: {
    icon: "alert-circle-outline",
    color: "#B44752",
    background: "#FFE7E8",
  },
} as const;
const darkEmptyVisuals: Record<
  keyof typeof emptyVisuals,
  { color: string; background: string }
> = {
  garage: { color: "#8CE2BF", background: "#24483F" },
  fuel: { color: "#AFC9FF", background: "#2B3F65" },
  charging: { color: "#8CE2BF", background: "#24483F" },
  expenses: { color: "#FFD498", background: "#4D3C29" },
  meters: { color: "#9BE2E8", background: "#24444C" },
  documents: { color: "#FFD498", background: "#4D3C29" },
  reminders: { color: "#FFB6BD", background: "#51343B" },
  progress: { color: "#D6BEFF", background: "#403752" },
  search: { color: "#AFC9FF", background: "#2B3F65" },
  offline: { color: "#AFC9FF", background: "#2B3F65" },
  error: { color: "#FFB6BD", background: "#51343B" },
};
export function EmptyState({
  kind = "garage",
  title,
  body,
  action,
}: {
  kind?: keyof typeof emptyVisuals;
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  const colors = useTheme();
  const visual = emptyVisuals[kind];
  const tone = colors === palettes.dark ? darkEmptyVisuals[kind] : visual;
  return (
    <Card style={{ padding: 20, alignItems: "center", gap: 10 }}>
      <View
        accessible={false}
        style={{
          width: 56,
          height: 56,
          borderRadius: 18,
          backgroundColor: tone.background,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Ionicons name={visual.icon} size={27} color={tone.color} />
      </View>
      <Text
        accessibilityRole="header"
        style={{
          color: colors.ink,
          fontSize: 17,
          lineHeight: 23,
          fontWeight: "700",
          textAlign: "center",
        }}
      >
        {title}
      </Text>
      {body && (
        <Text
          style={{
            color: colors.muted,
            fontSize: 14,
            lineHeight: 21,
            textAlign: "center",
          }}
        >
          {body}
        </Text>
      )}
      {action}
    </Card>
  );
}
export function ErrorState({
  message,
  retry,
}: {
  message: string;
  retry: () => void;
}) {
  return (
    <Card>
      <AppText>{t("error")}</AppText>
      <AppText muted>{readableError(message)}</AppText>
      <AppButton label={t("retry")} onPress={retry} />
    </Card>
  );
}
export function Sheet({
  visible,
  onClose,
  children,
  title,
  showCloseButton = true,
  minHeight,
}: {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
  showCloseButton?: boolean;
  minHeight?: number;
}) {
  return (
    <Popup
      visible={visible}
      onClose={onClose}
      title={title}
      showCloseButton={showCloseButton}
      minHeight={minHeight}
    >
      {children}
    </Popup>
  );
}

export function SheetSubheading({
  title,
  value,
  detail,
  onEdit,
  onDelete,
  onReminder,
  editLabel,
  deleteLabel,
  reminderLabel,
}: {
  title: string;
  value?: string;
  detail?: string;
  onEdit?: () => void;
  onDelete?: () => void;
  onReminder?: () => void;
  editLabel?: string;
  deleteLabel?: string;
  reminderLabel?: string;
}) {
  const colors = useTheme();
  return (
    <Card
      style={{
        paddingHorizontal: 16,
        paddingVertical: 8,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
      }}
    >
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        {value ? (
          <Text style={{ color: colors.ink, fontSize: 23, fontWeight: "800" }}>
            {value}
          </Text>
        ) : (
          <Text
            accessibilityRole="header"
            style={{ color: colors.ink, fontSize: 16, fontWeight: "700" }}
          >
            {title}
          </Text>
        )}
        {!!detail && (
          <Text style={{ color: colors.muted, fontSize: 13, fontWeight: "500" }}>
            {detail}
          </Text>
        )}
      </View>
      {onEdit && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={editLabel ?? t("edit")}
          onPress={onEdit}
          style={({ pressed }) => ({
            width: 56,
            height: 56,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 14,
            backgroundColor: pressed ? colors.background : "transparent",
          })}
        >
          <Ionicons name="create-outline" size={22} color={colors.primary} />
        </Pressable>
      )}
      {onDelete && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={deleteLabel ?? t("deleteRecord")}
          onPress={onDelete}
          style={({ pressed }) => ({
            width: 56,
            height: 56,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 14,
            backgroundColor: pressed ? colors.background : "transparent",
          })}
        >
          <Ionicons name="trash-outline" size={22} color={colors.danger} />
        </Pressable>
      )}
      {onReminder && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={reminderLabel ?? t("reminders")}
          onPress={onReminder}
          style={({ pressed }) => ({
            width: 56,
            height: 56,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 14,
            backgroundColor: pressed ? colors.background : "transparent",
          })}
        >
          <Ionicons name="alarm-outline" size={22} color={colors.primary} />
        </Pressable>
      )}
    </Card>
  );
}

export { requestConfirmation as ConfirmDialog } from "@/src/lib/confirmation";
const ToastContext =
  createContext<(message: string, type?: ToastType) => void>(showToast);
export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <ToastHost />
    </ToastContext.Provider>
  );
}
export const useToast = () => useContext(ToastContext);
export function Choice<T extends string>({
  values,
  value,
  onChange,
  compact = false,
}: {
  values: readonly T[];
  value: T;
  onChange: (v: T) => void;
  compact?: boolean;
}) {
  const c = useTheme();
  if (compact)
    return (
      <View
        accessibilityRole="radiogroup"
        style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}
      >
        {values.map((v) => (
          <Pressable
            key={v}
            accessibilityRole="radio"
            accessibilityState={{ checked: v === value }}
            onPress={() => onChange(v)}
            style={({ pressed }) => ({
              minHeight: 56,
              paddingHorizontal: 15,
              paddingVertical: 12,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: v === value ? c.primary : c.line,
              backgroundColor: v === value ? c.primary : c.surface,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: v === value ? c.background : c.ink,
              }}
            >
              {t(v as TranslationKey) ?? v}
            </Text>
          </Pressable>
        ))}
      </View>
    );
  return (
    <View style={{ gap: 8 }}>
      {values.map((v) => (
        <AppButton
          key={v}
          label={`${v === value ? "✓  " : ""}${t(v as TranslationKey) ?? v}`}
          secondary={v !== value}
          onPress={() => onChange(v)}
        />
      ))}
    </View>
  );
}
export function Skeleton() {
  return <ActivityIndicator accessibilityLabel={t("loading")} />;
}
