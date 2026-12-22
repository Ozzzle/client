import { request } from "./api";
import { mapQuest, type QuestResponse } from "./catalog";

export type Answer = "ACCEPTED" | "REJECTED";
type Status = Answer | "PENDING" | "CANCELED";
export const labels: Record<Status, string> = {
  PENDING: "Pending", ACCEPTED: "Accepted", REJECTED: "Declined", CANCELED: "Canceled",
};
type Applied = QuestResponse & { requestStatus: Status | null; myStatus: string | null };
export type Invitation = {
  id: number;
  requester: { id: number; name: string | null; bio: string | null } | null;
  quest: { id: number; title: string } | null;
  wishDate: string | null;
  message: string | null;
};

export async function loadRequests() {
  const [sent, hosted, inbox] = await Promise.all([
    request<Applied[]>("/me/quests?tab=applied"),
    request<QuestResponse[]>("/me/quests?tab=hosted"),
    request<Invitation[]>("/me/requests"),
  ]);
  return {
    sent: sent.map(row => ({
      quest: mapQuest(row), status: row.requestStatus, verified: row.myStatus === "COMPLETED",
    })),
    hosted: hosted.map(mapQuest),
    inbox,
  };
}

export async function apply(id: string, message: string, wishDate: string) {
  const result = await request<{ status: Status }>("/quests/" + id + "/requests", {
    method: "POST",
    body: JSON.stringify({ message: message.trim() || undefined, wishDate: wishDate || undefined }),
  });
  if (result.status !== "PENDING" && result.status !== "ACCEPTED") throw new Error("Unexpected status");
  return result.status === "ACCEPTED" ? "Accepted. You can open the chat now." : "Request sent.";
}

export async function cancel(id: string) {
  await request("/quests/" + id + "/requests", { method: "DELETE" });
  return "Participation canceled.";
}

export async function answer(id: number, status: Answer) {
  await request("/requests/" + id, { method: "PATCH", body: JSON.stringify({ status }) });
  return status === "ACCEPTED" ? "Request accepted." : "Request declined.";
}
