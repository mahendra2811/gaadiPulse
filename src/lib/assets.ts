import {
  VEHICLE_SUBTYPE_IMAGES,
  type VehicleSubtypeId,
} from "@/assets/vehicle-subtypes";
import { vehicleModelArtId } from "./vehicleModelMatch";
export const artwork = {
  logoWhiteBackground: require("../../assets/brand/generated/logo_white_background.png"),
  logoCircle: require("../../assets/media/logo/new/05-circle-light.png"),
  wordmarkDark: require("../../assets/media/logo/new/08-header-dark.png"),
};
export { VEHICLE_SUBTYPE_IMAGES as subtypeArtwork } from "@/assets/vehicle-subtypes";
const modelArtwork = {
  hero_splendor: require("../../assets/vehicle-models/runtime/hero_splendor.png"),
  royal_enfield_bullet: require("../../assets/vehicle-models/runtime/royal_enfield_bullet.png"),
  mahindra_scorpio: require("../../assets/vehicle-models/runtime/mahindra_scorpio.png"),
  toyota_fortuner: require("../../assets/vehicle-models/runtime/toyota_fortuner.png"),
  mahindra_bolero_camper: require("../../assets/vehicle-models/runtime/mahindra_bolero_camper.png"),
} as const;

export function vehicleModelArt(category: string, brand = "", model = "") {
  const id = vehicleModelArtId(category, brand, model);
  return id ? modelArtwork[id] : null;
}

export function vehicleArt(
  _category: string,
  subtype: string,
  brand = "",
  model = "",
) {
  const modelImage = vehicleModelArt(_category, brand, model);
  if (modelImage) return modelImage;
  return Object.prototype.hasOwnProperty.call(VEHICLE_SUBTYPE_IMAGES, subtype)
    ? VEHICLE_SUBTYPE_IMAGES[subtype as VehicleSubtypeId]
    : VEHICLE_SUBTYPE_IMAGES.other;
}
