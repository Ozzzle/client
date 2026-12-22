import { Platform } from "react-native";
import { auth } from "@/lib/firebase";

export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? "https://ozzzle.yoon-g.cloud";

export type ServerUser = {
  id: number;
  firebaseUid: string;
  email: string | null;
  type: "TOURIST" | "LOCAL" | null;
  stayType: "SHORT" | "LONG" | null;
  name: string | null;
  age: number | null;
  photoUrl: string | null;
  bio: string | null;
  regionId: number | null;
};

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error("로그인이 필요해요");

  const localWeb =
    __DEV__ &&
    Platform.OS === "web" &&
    typeof window !== "undefined" &&
    ["localhost", "127.0.0.1"].includes(window.location.hostname) &&
    API_URL === "https://ozzzle.yoon-g.cloud";
  const base = localWeb && (path === "/auth/me" || path === "/users/me") ? "/__ozzzle" : API_URL;
  const response = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.message ?? `서버 오류 (${response.status})`);
  }
  return response.json() as Promise<T>;
}

export function fetchMe() {
  return request<{ user: ServerUser; needsProfile: boolean }>("/auth/me");
}

export function saveProfile(
  profile: Partial<Pick<ServerUser, "type" | "stayType" | "name" | "bio" | "regionId">>,
) {
  return request<ServerUser>("/users/me", {
    method: "PATCH",
    body: JSON.stringify(profile),
  });
}

export function deleteAccount() {
  return request<{ ok: true }>("/users/me", { method: "DELETE" });
}

export async function fetchCities() {
  const response = await fetch(API_URL + "/regions");
  if (!response.ok) throw new Error("Could not load areas. Try again.");
  const states: { children: { id: number; name: string }[] }[] = await response.json();
  return states.flatMap(state => state.children);
}
