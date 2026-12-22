import { useEffect, useRef, useState } from "react";
import { request } from "@/lib/api";
import { auth } from "@/lib/firebase";
import { mapQuest, type QuestResponse } from "@/lib/catalog";
import type { Quest } from "./december";

type State = {
  uid: string | null;
  status: "loading" | "ready" | "error";
  ids: string[];
  saved: Quest[];
  counts: Record<string, number>;
  pending: string[];
};

function initial(uid: string | null): State {
  return { uid, status: "loading", ids: [], saved: [], counts: {}, pending: [] };
}

export function useLikes() {
  const [state, set] = useState(() => initial(null));
  const [attempt, setAttempt] = useState(0);
  const generation = useRef(0);
  const locks = useRef(new Set<string>());
  useEffect(() => {
    const session = generation;
    const stop = auth.onAuthStateChanged(async user => {
      const version = ++generation.current;
      locks.current.clear();
      const next = initial(user?.uid ?? null);
      if (!user) {
        set({ ...next, status: "ready" });
        return;
      }
      set(next);
      try {
        const rows = await request<QuestResponse[]>("/me/quests?tab=liked");
        if (version !== generation.current) return;
        const saved = rows.map(mapQuest);
        set({ ...next, saved, status: "ready", ids: saved.map(q => q.id) });
      } catch {
        if (version === generation.current) set({ ...next, status: "error" });
      }
    });
    return () => {
      session.current++;
      stop();
    };
  }, [attempt]);

  async function like(id: string) {
    if (state.status !== "ready" || locks.current.has(id) ||
        (auth.currentUser?.uid ?? null) !== state.uid) return;
    const add = !state.ids.includes(id);
    const version = generation.current;
    const local = !state.uid || id.startsWith("hosted-");
    if (!local && !/^[1-9]\d*$/.test(id)) return;
    locks.current.add(id);
    try {
      let count: number | undefined;
      if (!local) {
        set(old => ({ ...old, pending: [...old.pending, id] }));
        const result = await request<{ liked: boolean; likeCount: number }>(
          "/quests/" + id + "/like", { method: add ? "PUT" : "DELETE" },
        );
        if (result.liked !== add || !Number.isInteger(result.likeCount))
          throw new Error("Unexpected like response");
        count = result.likeCount;
      }
      if (generation.current !== version) return;
      set(old => ({
        ...old,
        pending: old.pending.filter(item => item !== id),
        ids: add ? [...old.ids, id] : old.ids.filter(item => item !== id),
        counts: count === undefined ? old.counts : { ...old.counts, [id]: count },
      }));
    } catch {
      // A failed response can mean the write succeeded. Reload before another toggle.
      if (generation.current === version)
        set(old => ({ ...old, status: "error", pending: old.pending.filter(item => item !== id) }));
    } finally {
      if (generation.current === version) locks.current.delete(id);
    }
  }

  function likeCount(q: Quest) {
    return state.counts[q.id] ?? q.likes + Number(!state.uid && state.ids.includes(q.id));
  }

  return {
    likes: state.ids,
    savedQuests: state.saved,
    likeStatus: state.status,
    guest: !state.uid,
    likeBusy: (id: string) => state.status !== "ready" || state.pending.includes(id),
    retryLikes: () => setAttempt(n => n + 1),
    likeCount,
    like,
  };
}
