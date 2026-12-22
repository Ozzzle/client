import { request } from "./api";
import { auth } from "./firebase";
import { parseTags, type Draft, type HostedQuest } from "@/components/create/model";

export function isPickedPhoto(photo: number | string): photo is string {
  return typeof photo === "string" && /^(data:image\/|blob:|file:|content:)/i.test(photo);
}

type Upload = {
  uploadUrl: string;
  headers: Record<string, string>;
  photoUrl: string;
};

async function upload(uri: string, uid: string) {
  const blob = await (await fetch(uri)).blob();
  const contentType = blob.type.toLowerCase();
  if (!blob.size || !["image/jpeg", "image/png", "image/webp"].includes(contentType))
    throw new Error("Choose a JPG, PNG or WebP photo.");
  if (auth.currentUser?.uid !== uid) throw new Error("Sign in again.");
  const signed = await request<Upload>("/uploads", {
    method: "POST",
    body: JSON.stringify({ contentType }),
  });
  const response = await fetch(signed.uploadUrl, {
    method: "PUT",
    headers: signed.headers,
    body: blob,
  });
  if (!response.ok) throw new Error("Photo upload failed. Try again.");
  return signed.photoUrl;
}

export async function createQuest(q: HostedQuest, draft: Draft, uid: string): Promise<HostedQuest> {
  const { point, city } = q.place;
  if (!point || !draft.category || q.photos.some(photo => !isPickedPhoto(photo)))
    throw new Error("Choose a supported place and your own photos.");
  const photoUrls: string[] = [];
  for (const photo of q.photos) {
    if (typeof photo === "string") photoUrls.push(await upload(photo, uid));
  }
  if (auth.currentUser?.uid !== uid) throw new Error("Sign in again.");
  const created = await request<{ id: number }>("/quests", {
    method: "POST",
    body: JSON.stringify({
      title: q.title,
      description: q.description,
      city: city === "Adelaide Hills" ? "Adelaide" : city,
      place: q.place.name,
      lat: point[0],
      lng: point[1],
      radiusM: q.radius,
      startDate: q.dates.start,
      endDate: q.dates.end,
      capacity: q.spots,
      category: draft.category,
      difficulty: { Easy: 1, Moderate: 2, Challenge: 3 }[q.level],
      tags: parseTags(draft.tags),
      photoUrls,
    }),
  });
  if (!Number.isInteger(created.id)) throw new Error("Could not confirm the post. Check before retrying.");
  return { ...q, id: "hosted-" + created.id, serverId: created.id, photos: photoUrls, photo: photoUrls[0] };
}
