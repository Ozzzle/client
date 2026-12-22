import { Inbox, RequestStatus, openInbox } from "@/components/explore/requests";
import { useRefreshRequests } from "@/components/explore/use-requests";
import { labels } from "@/lib/requests";
import { todayAt, type Listing } from "@/components/create/model";
import { useState } from "react";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuests, type Quest } from "@/components/explore/quests";
import { Action, Header } from "@/components/explore/flow";
import { Card, LikeStatus } from "@/components/explore/cards";
import { s, orange } from "@/styles/explore";
import { v } from "@/styles/verify";

const tabs = ["Season", "Applied", "Hosted"] as const;
const empty = [
  "No season quests started yet.",
  "You haven’t applied to join a quest yet.",
  "You haven’t hosted any quests yet.",
];
const months =
  "January February March April May June July August September October November December".split(
    " ",
  );
// The December preview includes an event starting in November and another ending in January.
function ended(q: Listing) {
  if ("host" in q) return q.dates.end < todayAt(q.place);
  if (q.period) return q.period.end < todayAt();
  const lastDay: Record<string, number> = {
    lights: 27,
    harbour: 26,
    salamanca: 26,
  };
  const until =
    q.id === "taste"
      ? new Date(2027, 0, 4)
      : new Date(2026, 11, (lastDay[q.id] ?? 31) + 1);
  return Date.now() >= until.getTime();
}
function Empty({ message }: { message: string }) {
  return (
    <View
      style={{ flex: 1, justifyContent: "center", gap: 20, paddingBottom: 60 }}
    >
      <Text style={[s.muted, { textAlign: "center" }]}>{message}</Text>
      <Action title="Browse quests" press={() => router.dismissTo("/quest")} />
    </View>
  );
}
export default function MyQuests() {
  const { view } = useLocalSearchParams<{ view?: string }>();
  const liked = view === "liked";
  const { requests, quests, likes, savedQuests, likeStatus, active, entries, selectedMonth, chat, listings, hosted } =
    useQuests();
  const { bottom } = useSafeAreaInsets();
  const [tab, setTab] = useState(0);
  useRefreshRequests(requests, !liked);
  const live = !!requests.uid;
  if (view === "requests") return (
    <View style={v.root}>
      <Header title="Requests" back={() => router.canGoBack() ? router.back() : router.replace("/profile")} />
      <ScrollView contentContainerStyle={v.pad}>
        {live ? <Inbox key={requests.uid} /> : <Text style={s.muted}>{requests.uid === null ? "Sign in to manage requests." : "Loading…"}</Text>}
      </ScrollView>
    </View>
  );
  const available = new Map<string, Listing>();
  for (const q of [...savedQuests, ...listings]) available.set(q.id, q);
  const favorites = [...likes].reverse().flatMap(id => available.get(id) ?? []);
  const cards = liked ? favorites : [
    ...hosted,
    ...requests.hosted.filter(q => !hosted.some(item => item.serverId === Number(q.id))),
  ];
  const today = new Date().getMonth();
  const rank = (m: number) =>
    m === selectedMonth ? -1 : m >= today ? m - today : 11 - m;
  const groups = new Map<number, Quest[]>();
  const records = new Map(entries.map((entry) => [entry.quest.id, entry]));
  const applied = live && tab === 1;
  for (const q of applied ? requests.sent.map(row => row.quest) : quests) {
    const entry = records.get(q.id);
    if (
      tab === 2 ||
      (tab === 0) !== (q.type === "Season") ||
      (!applied && !entry && !active.includes(q.id))
    )
      continue;
    const month = entry
      ? new Date(entry.time).getMonth()
      : q.period ? Number(q.period.start.slice(5, 7)) - 1 : q.id === "lights"
        ? 10
        : 11;
    groups.set(month, [...(groups.get(month) ?? []), q]);
  }
  return (
    <View style={v.root}>
      <Header
        title={liked ? "Liked quests" : "All quests"}
        back={() =>
          router.canGoBack() ? router.back() : router.replace("/profile")
        }
      />
      {!liked && (
        <View style={[s.row, { paddingHorizontal: 20 }]}>
          {tabs.map((label, i) => (
            <Pressable
              key={label}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === i }}
              onPress={() => setTab(i)}
              style={{
                flex: 1,
                alignItems: "center",
                paddingVertical: 12,
                borderBottomWidth: 2,
                borderColor: tab === i ? orange : "#eee",
              }}
            >
              <Text style={tab === i ? v.label : s.muted}>{label}</Text>
            </Pressable>
          ))}
        </View>
      )}
      <ScrollView
        key={tab}
        contentContainerStyle={[v.pad, { paddingBottom: bottom + 24 }]}
      >
        {!liked && live && tab === 2 && <Action title={"Received requests · " + requests.inbox.length} secondary press={openInbox} />}
        {!liked && live && tab !== 0 && <RequestStatus />}
        {liked && <LikeStatus showLoading />}
        {(!liked && live && tab !== 0 && requests.phase !== "ready") || (liked && likeStatus !== "ready") ? null : liked || tab === 2 ? (
          cards.length ? (
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "space-between",
                rowGap: 18,
              }}
            >
              {cards.map((q) => (
                <Card key={q.id} item={q} grid ended={ended(q)} />
              ))}
            </View>
          ) : liked ? (
            <Empty message="No liked quests yet." />
          ) : (
            <View style={[v.center, { paddingBottom: 60 }]}>
              <Text style={s.muted}>{empty[2]}</Text>
              <Action
                title="New quest"
                press={() => router.push("/create-quest")}
              />
            </View>
          )
        ) : groups.size ? (
          [...groups]
            .sort(([a], [b]) => rank(a) - rank(b))
            .map(([month, items]) => (
              <View key={month} style={{ gap: 12, marginTop: 8 }}>
                <Text style={s.title}>{months[month]}</Text>
                {items.map((q) => {
                  const record = records.get(q.id);
                  const sent = applied ? requests.sent.find(item => item.quest.id === q.id) : undefined;
                  const status = sent?.verified ? "Verified" : sent?.status ? labels[sent.status] : record
                    ? "Verified"
                    : ended(q)
                      ? "Ended"
                      : q.type === "Season"
                        ? "In progress"
                        : chat.rooms[q.id]
                          ? "Joined"
                          : "Pending";
                  return (
                    <Pressable
                      key={q.id}
                      accessibilityRole="button"
                      style={[s.row, { gap: 12, paddingVertical: 4 }]}
                      onPress={() =>
                        router.push({
                          pathname: record ? "/record" : "/activity",
                          params: { id: q.id },
                        })
                      }
                    >
                      <Image
                        source={record?.photo ?? q.photo}
                        style={{ width: 82, height: 76, borderRadius: 14 }}
                      />
                      <View style={{ flex: 1, gap: 3 }}>
                        <Text style={v.label}>{q.title}</Text>
                        <Text style={v.note}>
                          {q.region} · {q.date}
                        </Text>
                        <Text
                          style={[
                            v.note,
                            { color: record ? "#277450" : "#945200" },
                          ]}
                        >
                          {status}
                        </Text>
                      </View>
                      <Image
                        source={require("@/assets/images/explore/right.svg")}
                        style={{ width: 16, height: 16 }}
                      />
                    </Pressable>
                  );
                })}
              </View>
            ))
        ) : (
          <Empty message={empty[tab]} />
        )}
      </ScrollView>
    </View>
  );
}
