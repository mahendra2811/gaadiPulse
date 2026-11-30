import { afterEach, describe, expect, it } from "vitest";
import { setLocale } from "@/src/lib/i18n";
import { lastUpdatedText } from "@/src/utils/dateDisplay";

afterEach(() => setLocale("en-IN"));

describe("last updated calendar labels", () => {
  it("uses Today across UTC midnight when both times are the same vehicle-local day", () => {
    const label = lastUpdatedText(
      Date.parse("2026-11-29T19:00:37Z"),
      "Asia/Kolkata",
      new Date("2026-11-30T17:00:00Z"),
    );
    expect(label).toContain("Today");
    expect(label).toContain("12:30");
    expect(label).not.toContain(":37");
  });

  it("uses an unambiguous Hindi label for the previous local day", () => {
    setLocale("hi-IN");
    const label = lastUpdatedText(
      Date.parse("2026-11-29T18:00:24Z"),
      "Asia/Kolkata",
      new Date("2026-11-29T19:00:00Z"),
    );
    expect(label).toContain("बीते हुए कल");
    expect(label).not.toContain(":24");
  });

  it("shows the calendar date for older updates", () => {
    const label = lastUpdatedText(
      Date.parse("2026-11-27T10:00:00Z"),
      "Asia/Kolkata",
      new Date("2026-11-30T10:00:00Z"),
    );
    expect(label).toContain("27 Nov 2026");
    expect(label).not.toContain("Today");
    expect(label).not.toContain("Yesterday");
  });
});
