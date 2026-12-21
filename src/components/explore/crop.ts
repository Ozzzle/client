import type { ImageStyle } from "react-native";

// Position is a fraction of the available travel, independent of screen size.
export type Crop = { x: number; y: number; zoom: number; ratio: number };
export const centered = { x: 0.5, y: 0.5, zoom: 1 };
export function dimensions(crop: Crop) {
  return {
    w: Math.max(1, crop.ratio) * crop.zoom,
    h: Math.max(1, 1 / crop.ratio) * crop.zoom,
  };
}
export function placement(crop?: Crop): ImageStyle {
  if (!crop) return { position: "absolute", inset: 0 };
  const { w, h } = dimensions(crop);
  return {
    position: "absolute",
    width: `${100 * w}%`,
    height: `${100 * h}%`,
    left: `${100 * (1 - w) * crop.x}%`,
    top: `${100 * (1 - h) * crop.y}%`,
  };
}
const clamp = (value: number) => Math.max(0, Math.min(1, value));
export function move(
  crop: Crop,
  dx: number,
  dy: number,
  width: number,
  height: number,
) {
  const { w, h } = dimensions(crop);
  return {
    ...crop,
    x: w > 1 ? clamp(crop.x - dx / (width * (w - 1))) : 0.5,
    y: h > 1 ? clamp(crop.y - dy / (height * (h - 1))) : 0.5,
  };
}
export function zoomTo(crop: Crop, zoom: number) {
  const old = dimensions(crop);
  const next = dimensions({ ...crop, zoom });
  // Preserve the point under the center while zooming.
  const offset = (v: number, a: number, b: number) =>
    b <= 1 ? 0.5 : clamp(0.5 + ((v - 0.5) * (a - 1) * b) / (a * (b - 1)));
  return {
    ...crop,
    zoom,
    x: offset(crop.x, old.w, next.w),
    y: offset(crop.y, old.h, next.h),
  };
}
