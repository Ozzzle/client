import type { Crop } from "./crop";
import type { Quest } from "./december";
export type Entry = {
  quest: Quest;
  crop?: Crop;
  photo: string | number;
  note: string;
  time: number;
  demo: boolean;
};
export const codes = ["WA", "TAS", "NT", "QLD", "SA", "VIC", "NSW"];
export function monthPieces(entries: Entry[], date: Date) {
  const pieces = new Map<string, Entry>();
  for (const item of entries) {
    const when = new Date(item.time);
    if (
      when.getFullYear() === date.getFullYear() &&
      when.getMonth() === date.getMonth() &&
      codes.includes(item.quest.region) &&
      !pieces.has(item.quest.region)
    )
      pieces.set(item.quest.region, item);
  }
  return pieces;
}
// Approximate demo endpoints, not authoritative verification coordinates.
const spots: Record<string, [number, number]> = {
  lights: [-31.9522, 115.8591],
  harbour: [-33.8714, 151.2628],
  taste: [-42.887, 147.334],
  manly: [-33.8, 151.284],
  yarra: [-37.82, 144.965],
  brisbane: [-27.4746, 153.019],
  coottha: [-27.4857, 152.9594],
  kings: [-31.961, 115.843],
  glenelg: [-34.98, 138.51],
  lofty: [-34.974, 138.71],
  salamanca: [-42.886, 147.331],
  wineglass: [-42.169, 148.303],
  rfds: [-12.471, 130.85],
  garden: [-12.443, 130.833],
  murals: [-12.463, 130.841],
  carillon: [-35.299, 149.142],
  arboretum: [-35.288, 149.069],
  lake: [-35.299, 149.076],
};
export function distance(id: string, latitude: number, longitude: number, point?: [number, number]) {
  const spot = point ?? spots[id];
  if (!spot) throw new Error("No spot");
  const rad = Math.PI / 180;
  const a =
    Math.sin(((latitude - spot[0]) * rad) / 2) ** 2 +
    Math.cos(latitude * rad) *
      Math.cos(spot[0] * rad) *
      Math.sin(((longitude - spot[1]) * rad) / 2) ** 2;
  return 12742000 * Math.asin(Math.min(1, Math.sqrt(a)));
}
