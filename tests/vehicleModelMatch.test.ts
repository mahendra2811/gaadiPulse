import { describe, expect, it } from "vitest";
import { vehicleModelArtId } from "@/src/lib/vehicleModelMatch";

describe("model-specific vehicle artwork", () => {
  it("matches the five requested models, including full names in the model field", () => {
    expect(vehicleModelArtId("two_wheeler", "Hero", "Splendor Plus")).toBe(
      "hero_splendor",
    );
    expect(
      vehicleModelArtId("two_wheeler", "", "Royal Enfield Bullet 350"),
    ).toBe("royal_enfield_bullet");
    expect(vehicleModelArtId("four_wheeler", "Mahindra", "Scorpio N")).toBe(
      "mahindra_scorpio",
    );
    expect(
      vehicleModelArtId("four_wheeler", "Toyota", "Fortuner Legender"),
    ).toBe("toyota_fortuner");
    expect(vehicleModelArtId("commercial", "Mahindra", "Bolero Camper")).toBe(
      "mahindra_bolero_camper",
    );
  });

  it("keeps unrelated makes and categories on subtype artwork", () => {
    expect(vehicleModelArtId("four_wheeler", "Other", "Fortuner")).toBeNull();
    expect(vehicleModelArtId("two_wheeler", "", "Fortuner")).toBeNull();
    expect(vehicleModelArtId("commercial", "", "Bolero")).toBeNull();
    expect(vehicleModelArtId("four_wheeler", "", "Scorpion")).toBeNull();
  });
});
