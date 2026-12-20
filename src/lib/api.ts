import { auth } from "@/lib/firebase";

const API_URL =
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

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error("로그인이 필요해요");

  const response = await fetch(`${API_URL}${path}`, {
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
  profile: Partial<Pick<ServerUser, "type" | "stayType" | "name" | "bio">>,
) {
  return request<ServerUser>("/users/me", {
    method: "PATCH",
    body: JSON.stringify(profile),
  });
}

export function deleteAccount() {
  return request<{ ok: true }>("/users/me", { method: "DELETE" });
}
