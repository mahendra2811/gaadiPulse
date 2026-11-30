import * as Linking from "expo-linking";

export const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.pooniya.gaadipulse";
export const PLAY_REVIEW_URL =
  "https://play.google.com/store/apps/details?id=com.pooniya.gaadipulse&showAllReviews=true";
export function playCampaignUrl(campaign: string) {
  const referrer = new URLSearchParams({
    utm_source: "gaadipulse_app",
    utm_medium: "share",
    utm_campaign: campaign,
  });
  return `${PLAY_STORE_URL}&referrer=${encodeURIComponent(referrer.toString())}`;
}
export const PLAY_UPDATE_VERSION = "1.0.7";
export type PlayUpdateCheck = "unavailable" | "current" | "available";

export async function checkPlayUpdate(): Promise<PlayUpdateCheck> {
  return "unavailable";
}

export async function openPlayStore(url = PLAY_STORE_URL) {
  await Linking.openURL(url);
}

export async function checkAndStartPlayUpdate() {
  await openPlayStore();
  return "store" as const;
}
