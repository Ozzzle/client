import type { Quest } from "../explore/december";

const timeZones = {
  NSW: "Australia/Sydney",
  VIC: "Australia/Melbourne",
  QLD: "Australia/Brisbane",
  WA: "Australia/Perth",
  SA: "Australia/Adelaide",
  TAS: "Australia/Hobart",
  NT: "Australia/Darwin",
  ACT: "Australia/Sydney",
};

export type Place = {
  name: string;
  city: string;
  region: keyof typeof timeZones;
};

// Public places for the local preview. Do not send the user's searches or GPS to a geocoder.
export const places: Place[] = [
  { name: "Yarra Trail", city: "Richmond, Melbourne", region: "VIC" },
  { name: "Hosier Lane", city: "Melbourne", region: "VIC" },
  { name: "Brighton Bathing Boxes", city: "Melbourne", region: "VIC" },
  { name: "Fitzroy Gardens", city: "Melbourne", region: "VIC" },
  { name: "Sydney Opera House", city: "Sydney", region: "NSW" },
  { name: "Bondi Beach", city: "Sydney", region: "NSW" },
  { name: "Manly Wharf", city: "Sydney", region: "NSW" },
  { name: "South Bank Parklands", city: "Brisbane", region: "QLD" },
  { name: "New Farm Park", city: "Brisbane", region: "QLD" },
  { name: "Mount Coot-tha Lookout", city: "Brisbane", region: "QLD" },
  { name: "Kings Park", city: "Perth", region: "WA" },
  { name: "Elizabeth Quay", city: "Perth", region: "WA" },
  { name: "Thomson Bay", city: "Rottnest Island", region: "WA" },
  { name: "Adelaide Central Market", city: "Adelaide", region: "SA" },
  { name: "Glenelg Beach", city: "Adelaide", region: "SA" },
  { name: "Mount Lofty Summit", city: "Adelaide Hills", region: "SA" },
  { name: "Salamanca Place", city: "Hobart", region: "TAS" },
  { name: "Princes Wharf No. 1", city: "Hobart", region: "TAS" },
  { name: "Wineglass Bay Lookout", city: "Freycinet", region: "TAS" },
  { name: "Darwin Waterfront", city: "Darwin", region: "NT" },
  { name: "George Brown Darwin Botanic Gardens", city: "Darwin", region: "NT" },
  { name: "Stokes Hill Wharf", city: "Darwin", region: "NT" },
  { name: "National Carillon", city: "Canberra", region: "ACT" },
  { name: "National Arboretum", city: "Canberra", region: "ACT" },
  { name: "Lake Burley Griffin", city: "Canberra", region: "ACT" },
];

export const categories = ["Nature", "Festival", "Food", "Culture"] as const;
export type Photo = number | string;
export type Venue = { place: Place; radius: number };
// Both endpoints are inclusive. A one-day quest has the same start and end.
export type QuestDates = { start: string; end: string };
export type Draft = {
  photos: Photo[];
  title: string;
  description: string;
  spots: number;
  dates?: QuestDates;
  venue?: Venue;
  category?: (typeof categories)[number];
  tags: string;
  level: Quest["level"];
};
export const initialDraft: Draft = {
  photos: [],
  title: "",
  description: "",
  spots: 1,
  tags: "",
  level: "Easy",
};
export type Host = { type: "Tourist" | "Local"; name: string; bio: string };
export type HostedQuest = Omit<Quest, "type" | "official" | "photo"> &
  Venue & {
    host: Host;
    type: Host["type"];
    dates: QuestDates;
    spots: number;
    photos: Photo[];
    photo: Photo;
  };
export type Listing = Quest | HostedQuest;

// Keep calendar days as YYYY-MM-DD, independent of the device's time zone.
export function todayAt(place?: Place, now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-AU", {
    timeZone: timeZones[place?.region ?? "NSW"],
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  return ["year", "month", "day"]
    .map((key) => parts.find((p) => p.type === key)?.value)
    .join("-");
}
export function formatDay(day: string, weekday = false) {
  return new Date(day + "T00:00:00Z").toLocaleDateString("en-US", {
    timeZone: "UTC",
    weekday: weekday ? "short" : undefined,
    month: "short",
    day: "numeric",
  });
}

export function chooseDay(day: string, current?: QuestDates): QuestDates {
  if (!current || current.start !== current.end)
    return { start: day, end: day };
  return day < current.start
    ? { start: day, end: current.start }
    : { start: current.start, end: day };
}

// ISO date-only strings are parsed in UTC, so a daylight saving change cannot add or drop a day.
export function dayCount({ start, end }: QuestDates) {
  return 1 + (Date.parse(end) - Date.parse(start)) / 86400000;
}

export function formatDates({ start, end }: QuestDates, includeYear = false) {
  const firstYear = start.slice(0, 4);
  const lastYear = end.slice(0, 4);
  if (start === end)
    return formatDay(start, true) + (includeYear ? ", " + firstYear : "");
  const crossesYear = firstYear !== lastYear;
  const from = formatDay(start) + (crossesYear ? ", " + firstYear : "");
  const to =
    formatDay(end) + (includeYear || crossesYear ? ", " + lastYear : "");
  return from + " – " + to;
}

export function verificationDeadline({ end }: QuestDates) {
  const date = new Date(end);
  date.setUTCDate(date.getUTCDate() + 6);
  return date.toISOString().slice(0, 10);
}

function isCalendarDay(day: string) {
  const time = Date.parse(day);
  return (
    Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === day
  );
}

export function validDates(
  dates: QuestDates | undefined,
  today: string,
): dates is QuestDates {
  return (
    !!dates &&
    isCalendarDay(dates.start) &&
    isCalendarDay(dates.end) &&
    dates.start >= today &&
    dates.end >= dates.start
  );
}

export function radiusLabel(value: number) {
  return value < 1000 ? value + "m" : value / 1000 + "km";
}
export function parseTags(value: string) {
  return [
    ...new Set(
      value
        .trim()
        .split(/[\s,#]+/)
        .filter(Boolean),
    ),
  ];
}
export function canPost(d: Draft, today: string) {
  const title = d.title.trim(),
    description = d.description.trim();
  return (
    d.photos.length >= 1 &&
    d.photos.length <= 5 &&
    title.length >= 2 &&
    title.length <= 40 &&
    description.length >= 10 &&
    description.length <= 1000 &&
    d.spots >= 1 &&
    d.spots <= 10 &&
    validDates(d.dates, today) &&
    !!d.venue &&
    d.venue.radius >= 500 &&
    d.venue.radius <= 10000 &&
    !!d.category &&
    parseTags(d.tags).length <= 4
  );
}

export function buildQuest(d: Draft, host: Host): HostedQuest | undefined {
  if (!d.venue || !d.dates || !canPost(d, todayAt(d.venue.place))) return;
  const { place, radius } = d.venue;
  return {
    id: "hosted-" + Date.now(),
    title: d.title.trim(),
    description: d.description.trim(),
    host,
    type: host.type,
    spots: d.spots,
    level: d.level,
    photos: d.photos,
    photo: d.photos[0],
    area: place.name,
    region: place.region,
    place,
    radius,
    dates: d.dates,
    date: formatDates(d.dates),
    proof: "Verify with 1 photo and your location",
    tags: [d.category, ...parseTags(d.tags)].map((t) => "#" + t).join(" "),
    likes: 0,
  };
}
