import { useDemoRooms, phase } from "../chat/rooms";
import { useRequests } from "./use-requests";
import { useLikes } from "./use-likes";
import { useCatalog } from "./catalog";
import type { Quest } from "./december";
import type { HostedQuest, Listing } from "../create/model";
import {
  createContext,
  useEffect,
  useContext,
  useState,
  type PropsWithChildren,
} from "react";

import type { Entry } from "./verification";
import { auth } from "@/lib/firebase";
export type { Quest };
function usePreview() {
  const chat = useDemoRooms();
  const clearChat = chat.clear;
  function startDemo(q: Quest) {
    if (q.type === "Season") return;
    setActive((ids) => (ids.includes(q.id) ? ids : [...ids, q.id]));
    chat.accept(q);
  }
  const [hosted, setHosted] = useState<HostedQuest[]>([]);
  const catalog = useCatalog();
  const requests = useRequests();
  const favorites = useLikes();
  const quests = catalog.quests.map(q => ({ ...q, likes: favorites.likeCount(q) }));
  const listings: Listing[] = [
    ...hosted,
    ...quests.filter(q => !hosted.some(h => h.serverId === Number(q.id))),
  ];
  function publish(post: HostedQuest) {
    setHosted((old) => [post, ...old]);
  }
  const [entries, setEntries] = useState<Entry[]>([]);
  const [period, setPeriod] = useState(() => new Date());
  const selectedMonth = period.getMonth();
  const selectedYear = period.getFullYear();
  function setMonth(month: number, year = new Date().getFullYear()) {
    setPeriod(new Date(year, month, 1));
  }
  const [active, setActive] = useState<string[]>([]);
  useEffect(
    () =>
      auth.onAuthStateChanged(() => {
        clearChat();
        setHosted([]);
        setEntries([]);
        setActive([]);
        setMonth(new Date().getMonth());
      }),
    [clearChat],
  );
  function complete(record: Entry) {
    if (
      !active.includes(record.quest.id) ||
      (record.quest.type !== "Season" &&
        (!record.demo ||
          !chat.rooms[record.quest.id] ||
          !["today", "after"].includes(
            phase(chat.rooms[record.quest.id], Date.now()),
          )))
    )
      return;
    setEntries((old) =>
      old.some((x) => x.quest.id === record.quest.id) ? old : [record, ...old],
    );
    setPeriod(new Date(record.time));
    setActive((old) => old.filter((x) => x !== record.quest.id));
  }
  function toggle(ids: string[], id: string) {
    return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
  }
  return {
    chat,
    startDemo,
    catalog,
    quests,
    hosted,
    listings,
    publish,
    entries,
    complete,
    selectedMonth,
    selectedYear,
    setMonth,
    requests,
    ...favorites,
    active,
    join: (id: string) => setActive((old) => toggle(old, id)),
  };
}
const Preview = createContext<ReturnType<typeof usePreview> | null>(null);
export function QuestProvider({ children }: PropsWithChildren) {
  const value = usePreview();
  return <Preview.Provider value={value}>{children}</Preview.Provider>;
}
export function useQuests() {
  const value = useContext(Preview);
  if (!value) throw new Error("QuestProvider missing");
  return value;
}
