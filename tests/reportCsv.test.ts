import { describe, expect, it } from "vitest";
import { csvCell } from "../src/features/reports/csv";

describe("CSV cell escaping", () => {
  it("quotes cells and prevents spreadsheet formulas", () => {
    expect(csvCell('hello,"world"')).toBe('"hello,""world"""');
    for (const input of [
      "=SUM(1,1)",
      "+cmd",
      "-cmd",
      "@cmd",
      " \t=cmd",
      "\tcmd",
    ])
      expect(csvCell(input)).toMatch(/^"'/);
    expect(csvCell("normal")).toBe('"normal"');
  });
});
