export type ScreenBannerName =
  "garage" | "fuel" | "expenses" | "progress" | "reports";

// Keep the shared banner slot available while screen banners are temporarily disabled.
export function ScreenBanner(_props: { name: ScreenBannerName }) {
  return null;
}
