import {
  createContext,
  useContext,
  useState,
  type PropsWithChildren,
} from "react";

export { quests, type Quest } from "./december";
function usePreview() {
  const [likes, setLikes] = useState<string[]>([]);
  const [active, setActive] = useState<string[]>([]);
  function toggle(ids: string[], id: string) {
    return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
  }
  return {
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
