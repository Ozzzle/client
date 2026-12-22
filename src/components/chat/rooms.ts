import { useCallback, useEffect, useState } from "react";
import type { Quest } from "../explore/december";
export const places: Record<string, string> = {
  bondi: "Coogee Beach",
  brighton: "Dendy Street Beach",
  hosier: "Hosier Lane",
  newfarm: "New Farm Park",
  rottnest: "Wadjemup Lighthouse",
  market: "Adelaide Central Market",
};
export type Message = {
  id: number;
  by: "Sadie" | "David" | "You";
  body: string;
  time: number;
};
export type Room = {
  quest: Quest;
  day: number;
  until: number;
  messages: Message[];
  unread: number;
  replyAt?: number;
};
export function clock(time: number) {
  return new Date(time).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}
export function shortDate(time: number) {
  return new Date(time).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}
export function phase(room: Room, now: number) {
  if (now < room.day) return "before";
  if (now >= room.until) return "ended";
  return new Date(now).toDateString() === new Date(room.day).toDateString()
    ? "today"
    : "after";
}
// Choose a demo meeting date inside the December fixture.
function openRoom(quest: Quest, now: number): Room {
  const market = quest.slug === "market";
  const day = new Date(
    Math.min(
      +new Date(2026, 11, 31),
      Math.max(+new Date(2026, 11, market ? 21 : 1), now),
    ),
  );
  day.setHours(0, 0, 0, 0);
  if (market && day.getDate() >= 25 && day.getDate() <= 28) day.setDate(29);
  const end = new Date(day);
  end.setDate(day.getDate() + 7);
  return {
    quest,
    day: +day,
    until: +end,
    unread: 1,
    messages: [
      { id: 1, by: "Sadie", body: "Hi! Thanks for joining.", time: now },
    ],
  };
}
export function useDemoRooms() {
  const [rooms, setRooms] = useState<Record<string, Room>>({});
  const pending = Object.values(rooms).some((r) => r.replyAt);
  useEffect(() => {
    if (!pending) return;
    // Only poll the demo inbox while a sample reply is pending.
    const timer = setInterval(() => {
      const now = Date.now();
      setRooms((old) => {
        let next = old;
        for (const [id, r] of Object.entries(old)) {
          if (!r.replyAt || r.replyAt > now) continue;
          if (next === old) next = { ...old };
          next[id] = {
            ...r,
            replyAt: undefined,
            unread: r.unread + 1,
            messages: [
              ...r.messages,
              {
                id: r.messages.length + 1,
                by: "David",
                time: now,
                body: "Hi everyone! Looking forward to it.",
              },
            ],
          };
        }
        return next;
      });
    }, 2500);
    return () => clearInterval(timer);
  }, [pending]);
  function accept(q: Quest) {
    if (q.type === "Season") return;
    const room = openRoom(q, Date.now());
    setRooms((old) => (old[q.id] ? old : { ...old, [q.id]: room }));
  }
  function send(id: string, text: string) {
    const body = text.trim();
    if (!body || body.length > 1000) return;
    const time = Date.now();
    setRooms((old) => {
      const r = old[id];
      if (!r) return old;
      return {
        ...old,
        [id]: {
          ...r,
          replyAt: r.messages.length === 1 ? time + 3000 : r.replyAt,
          unread: 0,
          messages: [
            ...r.messages,
            { id: r.messages.length + 1, by: "You", time, body },
          ],
        },
      };
    });
  }
  function read(id: string) {
    setRooms((old) =>
      old[id]?.unread ? { ...old, [id]: { ...old[id], unread: 0 } } : old,
    );
  }
  const clear = useCallback(() => setRooms({}), []);
  return { rooms, accept, send, read, clear };
}
