import { API_URL } from "./api";
import { formatDates } from "@/components/create/model";
import { quests as samples, type Quest } from "@/components/explore/december";

export type QuestResponse = {
  id: number;
  slug: string | null;
  title: string;
  description: string;
  place: string;
  region: { name: string };
  stateCode: string;
  authorType: "LOCAL" | "TOURIST" | "SEASON";
  category: string | null;
  difficulty: number;
  tags: string[];
  likeCount: number;
  startDate: string;
  endDate: string;
  lat: number;
  lng: number;
  radiusM: number;
  proofGuide: string | null;
  officialUrl: string | null;
  coverPhotoUrl: string | null;
  photoUrls: string[];
  memberCount?: number;
  capacity: number | null;
  author?: Quest["author"];
};

const types = { LOCAL: "Local", TOURIST: "Tourist", SEASON: "Season" } as const;
const levels = ["Easy", "Moderate", "Challenge"] as const;

export function mapQuest(row: QuestResponse): Quest {
  const period = { start: row.startDate.slice(0, 10), end: row.endDate.slice(0, 10) };
  const type = types[row.authorType];
  const level = levels[row.difficulty - 1];
  if (!Number.isSafeInteger(row.id) || !type || !level || !row.title ||
      !Number.isFinite(Date.parse(period.start)) || !Number.isFinite(Date.parse(period.end)))
    throw new Error("Invalid quest");
  const cover = row.coverPhotoUrl || row.photoUrls?.[0];
  const url = cover?.startsWith("/") && !cover.startsWith("//")
    ? API_URL.replace(/\/$/, "") + cover
    : cover;
  // Only reuse the matching bundled image. Text, counts and dates come from the API.
  const photo = url && /^https?:\/\//i.test(url)
    ? url
    : samples.find(item => item.id === row.slug)?.photo ??
      require("@/assets/images/explore/no-photo.svg");
  return {
    id: String(row.id),
    slug: row.slug ?? undefined,
    title: row.title,
    area: row.place,
    city: row.region.name,
    region: row.stateCode,
    type, level, period, photo,
    date: formatDates(period, period.start.slice(0, 4) !== String(new Date().getFullYear())),
    point: [row.lat, row.lng],
    radiusM: row.radiusM ?? 500,
    description: row.description,
    tags: [row.category, ...(row.tags ?? [])].filter(Boolean).join(" "),
    proof: row.proofGuide || "Verify with a photo and your location.",
    official: /^https?:\/\//i.test(row.officialUrl ?? "") ? row.officialUrl! : "",
    likes: row.likeCount,
    memberCount: row.memberCount,
    capacity: row.capacity,
    author: row.author,
  };
}

export async function fetchCatalog(id: string | undefined, signal: AbortSignal): Promise<Quest[]> {
  if (id !== undefined && !/^[1-9]\d*$/.test(id)) throw new Error("Invalid quest ID");
  const path = id === undefined ? "/quests" : "/quests/" + id;
  const response = await fetch(API_URL.replace(/\/$/, "") + path, { signal });
  if (!response.ok) throw new Error("Quest request failed");
  const data = await response.json();
  if (id === undefined) return data.map(mapQuest);
  const quest = mapQuest(data);
  if (quest.id !== id) throw new Error("Unexpected quest ID");
  return [quest];
}
