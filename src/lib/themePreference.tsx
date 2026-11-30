import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Appearance, Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import { StatusBar } from "expo-status-bar";
import { ThemeContext, palettes, useTheme } from "./theme";
import type { ThemeMode } from "./themeMode";

const storageKey = "gaadipulse.appearance";
const SetThemePreferenceContext = createContext<(mode: ThemeMode) => void>(
  () => {},
);

function parseTheme(value: string | null): ThemeMode {
  return value === "light" || value === "dark" ? value : "system";
}

function initialTheme(): ThemeMode {
  try {
    return parseTheme(
      Platform.OS === "web"
        ? (globalThis.localStorage?.getItem(storageKey) ?? null)
        : SecureStore.getItem(storageKey),
    );
  } catch {
    return "system";
  }
}

export function ThemePreferenceProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(initialTheme);

  useEffect(() => {
    if (Platform.OS !== "web")
      Appearance.setColorScheme(mode === "system" ? "unspecified" : mode);
  }, [mode]);

  const saveMode = useCallback((next: ThemeMode) => {
    setMode(next);
    if (Platform.OS === "web") {
      try {
        globalThis.localStorage?.setItem(storageKey, next);
      } catch {
        // The in-memory choice still applies for this session.
      }
    } else {
      void SecureStore.setItemAsync(storageKey, next).catch(() => {});
    }
  }, []);

  return (
    <SetThemePreferenceContext.Provider value={saveMode}>
      <ThemeContext.Provider value={mode}>{children}</ThemeContext.Provider>
    </SetThemePreferenceContext.Provider>
  );
}

export function useSetThemePreference() {
  return useContext(SetThemePreferenceContext);
}

export function ThemedStatusBar() {
  const colors = useTheme();
  return <StatusBar style={colors === palettes.dark ? "light" : "dark"} />;
}
