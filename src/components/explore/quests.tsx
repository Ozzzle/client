import {
  createContext,
  useEffect,
  useContext,
  useState,
  type PropsWithChildren,
} from "react";

import type { Entry } from "./verification";
import { auth } from "@/lib/firebase";
export { quests, type Quest } from "./december";
function usePreview() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [selectedMonth, setMonth] = useState(() => new Date().getMonth());
  const [likes, setLikes] = useState<string[]>([]);
  const [active, setActive] = useState<string[]>([]);
  useEffect(
    () =>
      auth.onAuthStateChanged(() => {
        setEntries([]);
        setLikes([]);
        setActive([]);
        setMonth(new Date().getMonth());
      }),
    [],
  );
  function complete(record: Entry) {
    if (!active.includes(record.quest.id) || record.quest.type !== "Season")
      return;
    setEntries((old) =>
      old.some((x) => x.quest.id === record.quest.id) ? old : [record, ...old],
    );
    setMonth(new Date(record.time).getMonth());
    setActive((old) => old.filter((x) => x !== record.quest.id));
  }
  function toggle(ids: string[], id: string) {
    return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
  }
  return {
    entries,
    complete,
    selectedMonth,
    setMonth,
    likes,
    active,
    like: (id: string) => setLikes((old) => toggle(old, id)),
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
