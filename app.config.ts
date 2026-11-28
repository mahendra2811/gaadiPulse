import type { ExpoConfig } from "expo/config";
import localeRegistry from "./src/lib/i18n/locales/registry.json";
const nativeLocales = [
  ...new Set(Object.keys(localeRegistry).map((locale) => locale.split("-")[0])),
];
const config: ExpoConfig = {
  name: "GaadiPulse",
  slug: "gaadipulse",
  owner: "mahi0092-org",
  extra: {
    eas: { projectId: "ce82f4c1-96f7-4b68-9a4a-7334b3370332" },
  },
  runtimeVersion: { policy: "appVersion" },
  updates: {
    url: "https://u.expo.dev/ce82f4c1-96f7-4b68-9a4a-7334b3370332",
    checkAutomatically: "NEVER",
    fallbackToCacheTimeout: 0,
  },
  scheme: "gaadipulse",
  version: "1.0.8",
  orientation: "default",
  userInterfaceStyle: "automatic",
  icon: "./assets/brand/generated/app-icon.png",
  web: { favicon: "./assets/brand/generated/favicon.png" },
  android: {
    versionCode: 37,
    playStoreUrl:
      "https://play.google.com/store/apps/details?id=com.pooniya.gaadipulse",
    softwareKeyboardLayoutMode: "resize",
    blockedPermissions: [
      "android.permission.READ_EXTERNAL_STORAGE",
      "android.permission.WRITE_EXTERNAL_STORAGE",
      "android.permission.ACCESS_FINE_LOCATION",
      "android.permission.ACCESS_COARSE_LOCATION",
      "android.permission.ACCESS_BACKGROUND_LOCATION",
      "android.permission.RECORD_AUDIO",
      "android.permission.CAMERA",
    ],
    package: process.env.ANDROID_PACKAGE ?? "com.pooniya.gaadipulse",
    adaptiveIcon: {
      foregroundImage: "./assets/brand/generated/adaptive-foreground.png",
      backgroundColor: "#FFFFFF",
    },
  },
  plugins: [
    "./plugins/withOptionalAndroidFeatures",
    "expo-router",
    "expo-updates",
    "expo-status-bar",
    "expo-web-browser",
    "expo-image",
    "expo-font",
    "expo-sharing",
    "@react-native-community/datetimepicker",
    [
      "expo-notifications",
      {
        icon: "./assets/brand/generated/notification-icon.png",
        color: "#147D69",
      },
    ],
    "expo-secure-store",
    [
      "expo-localization",
      {
        supportedLocales: {
          android: nativeLocales,
          ios: nativeLocales,
        },
      },
    ],
    [
      "expo-splash-screen",
      {
        image: "./assets/brand/generated/logo_white_background.png",
        imageWidth: 180,
        backgroundColor: "#FFFFFF",
      },
    ],
    [
      "expo-build-properties",
      {
        android: {
          enableMinifyInReleaseBuilds: true,
          enableShrinkResourcesInReleaseBuilds: true,
        },
      },
    ],
  ],
};
export default config;
