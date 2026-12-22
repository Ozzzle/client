import { ProfileLink, RequestButtons, RequestInfo } from "@/components/explore/requests";
import { useRefreshRequests } from "@/components/explore/use-requests";
import { HostedDetail } from "@/components/create/hosted-detail";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Linking, Pressable, ScrollView, View, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Badge, Dialog, LikeStatus, More, Rail } from "@/components/explore/cards";
import { CatalogStatus, useCatalog } from "@/components/explore/catalog";
import { useQuests } from "@/components/explore/quests";
import { s, orange } from "@/styles/explore";

const rules = [
  "Verify with 1 photo and your current location",
  "You can verify once during the period",
  "Only within 500m of the quest spot",
];
function back() {
  if (router.canGoBack()) router.back();
  else router.replace("/quest");
}

export default function Activity() {
  const { id, fromChat } = useLocalSearchParams<{
    id: string;
    fromChat?: string;
  }>();
  const detail = useCatalog(id ?? "");
  const q = detail.quests[0];
  const { requests, quests, hosted, entries, likes, guest, likeBusy, likeCount, active, join, like, chat, startDemo } =
    useQuests();
  useRefreshRequests(requests, !!q && q.type !== "Season");
  const [request, setRequest] = useState(false);
  const insets = useSafeAreaInsets();
  const mine = hosted.find((item) => item.id === id);
  if (mine) return <HostedDetail key={mine.id} quest={mine} back={back} />;
  if (!q)
    return (
      <View style={[s.screen, { justifyContent: "center", padding: 20 }]}>
        <CatalogStatus catalog={detail} detail />
        <More label="Back" onPress={back} />
      </View>
    );
  const season = q.type === "Season",
    joined = active.includes(q.id),
    liked = likes.includes(q.id);
  const live = !season && requests.uid !== null;
  const room = live ? undefined : chat.rooms[q.id];
  const verified = entries.some((e) => e.quest.id === q.id);
  const others = quests
    .filter((item) => item.id !== q.id && item.type === "Local")
    .sort(
      (a, b) =>
        Number(b.region === q.region) - Number(a.region === q.region) ||
        Number(b.level === q.level) - Number(a.level === q.level),
    )
    .slice(0, 3);
  return (
    <View style={s.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        <View
          style={{
            aspectRatio: 402 / 290,
            justifyContent: "space-between",
            padding: 20,
            paddingTop: insets.top + 14,
          }}
        >
          <Image
            source={q.photo}
            style={{ position: "absolute", inset: 0 }}
            contentFit="cover"
          />
          <Pressable
            onPress={back}
            accessibilityRole="button"
            hitSlop={8}
            style={[
              s.row,
              {
                backgroundColor: "rgba(255,255,255,.92)",
                alignSelf: "flex-start",
                paddingHorizontal: 10,
                paddingVertical: 5,
                borderRadius: 22,
              },
            ]}
          >
            <Image
              source={require("@/assets/images/explore/back.svg")}
              style={{ width: 20, height: 20 }}
            />
            <Text style={s.body}>Back</Text>
          </Pressable>
          <Badge type={q.type} />
        </View>
        <View style={[s.section, { marginTop: 24, gap: 12 }]}>
          {verified ? (
            <Pressable
              onPress={() =>
                router.push({ pathname: "/record", params: { id: q.id } })
              }
              style={{
                padding: 14,
                borderRadius: 14,
                backgroundColor: "#fff6e8",
              }}
            >
              <Text style={[s.muted, { color: "#855317" }]}>
                You finished this quest · View my record ›
              </Text>
            </Pressable>
          ) : joined && season ? (
            <Text
              style={[
                s.muted,
                { backgroundColor: "#fff6e8", padding: 12, borderRadius: 12 },
              ]}
            >
              In progress · {q.date}
            </Text>
          ) : null}
          <Text
            style={[
              s.title,
              { fontFamily: "PoppinsSemiBold", fontSize: 22, lineHeight: 27 },
            ]}
          >
            {q.title}
          </Text>
          <Text style={s.body}>{q.description}</Text>
          {!live && <Text style={s.muted}>{guest ? "Demo · Likes and participation last for this session only." : "Demo · Participation lasts for this session only."}</Text>}
          <View style={s.row}>
            <Image
              source={require("@/assets/images/explore/pin.svg")}
              style={{ width: 20, height: 20 }}
            />
            <Text style={s.muted}>
              {[q.area, q.city].filter((v, i, arr) => arr.indexOf(v) === i).join(", ")} ({q.region}) · {q.radiusM}m radius
            </Text>
          </View>
          <View style={s.row}>
            <Image
              source={require("@/assets/images/explore/calendar.svg")}
              style={{ width: 20, height: 20 }}
            />
            <Text style={s.muted}>{q.date} · {q.level}</Text>
          </View>
        </View>
        <View style={[s.section, { marginTop: 38, gap: 4 }]}>
          <Text style={[s.title, { color: orange, marginBottom: 8 }]}>
            How to verify
          </Text>
          <Text style={s.body}>{q.proof}</Text>
          {!!q.official && <Pressable
            accessibilityRole="link"
            onPress={() => Linking.openURL(q.official)}
          >
            <Text style={[s.body, { textDecorationLine: "underline" }]}>
              Official visitor guide ↗
            </Text>
          </Pressable>}
          {rules.map((rule) => (
            <View style={[s.row, { gap: 10 }]} key={rule}>
              <Image
                source={require("@/assets/images/explore/dot.svg")}
                style={{ width: 4, height: 4 }}
              />
              <Text style={[s.muted, { flex: 1 }]}>{rule.replace("500m", q.radiusM + "m")}</Text>
            </View>
          ))}
        </View>
        {!season && (
          <View style={[s.section, { marginTop: 36, gap: 10 }]}>
            <View style={s.between}>
              <Text style={s.title}>Members</Text>
              <Text style={s.muted}>
                {q.memberCount ?? 0}{q.capacity != null ? " / " + q.capacity : ""} joined
              </Text>
            </View>
            {q.author && (live ? <ProfileLink key={q.author.id} id={q.author.id} label={"Host · " + (q.author.name || "Member")} /> : <Text style={s.body}>Host · {q.author.name}</Text>)}
            {live && <RequestInfo key={requests.uid + q.id} quest={q} reload={detail.retry} />}
            {!!q.author?.bio && <Text style={s.muted}>{q.author.bio}</Text>}
          </View>
        )}
        <View
          style={{
            borderTopWidth: 10,
            borderColor: "#fafafa",
            marginTop: 40,
            paddingTop: 24,
          }}
        >
          <View style={[s.between, { marginHorizontal: 20, marginBottom: 14 }]}>
            <Text style={s.title}>Similar local picks</Text>
            <More
              label="More quests"
              onPress={() => router.dismissTo("/quest")}
            />
          </View>
          {others.length ? <Rail items={others} /> : <Text style={[s.muted, { marginHorizontal: 20 }]}>No similar quests yet.</Text>}
        </View>
      </ScrollView>
      {!live && joined && !season && !room && (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            startDemo(q);
            router.push({ pathname: "/room", params: { id: q.id } });
          }}
          style={{ padding: 12, alignItems: "center" }}
        >
          <Text style={[s.body, { color: "#975604" }]}>
            Demo · Simulate host acceptance
          </Text>
        </Pressable>
      )}
      <LikeStatus />
      <View style={[s.footer, { paddingHorizontal: 24, paddingBottom: insets.bottom + 16 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Like quest"
          disabled={likeBusy(q.id)}
          accessibilityState={{ selected: liked, busy: likeBusy(q.id) }}
          onPress={() => like(q.id)}
          style={{ width: 44, alignItems: "center" }}
        >
          <Image
            source={
              liked
                ? require("@/assets/images/explore/liked.svg")
                : require("@/assets/images/explore/like.svg")
            }
            style={{ width: 28, height: 28 }}
          />
          <Text style={[s.body, { fontSize: 14, lineHeight: 20 }]}>
            {likeCount(q)}
          </Text>
        </Pressable>
        {live ? (
          <RequestButtons key={requests.uid + q.id} quest={q} reload={detail.retry} />
        ) : room ? (
          <Pressable
            accessibilityRole="button"
            style={[s.button, { flex: 1 }]}
            onPress={() =>
              fromChat && router.canGoBack()
                ? router.back()
                : router.push({ pathname: "/room", params: { id: q.id } })
            }
          >
            <Text style={s.btnText}>Open chat</Text>
          </Pressable>
        ) : verified ? (
          <View style={[s.button, { flex: 1, backgroundColor: "#eeeeee" }]}>
            <Text style={s.muted}>Verified</Text>
          </View>
        ) : joined && season ? (
          <>
            <Pressable
              style={[s.button, s.outline, { flex: 1 }]}
              onPress={() => join(q.id)}
            >
              <Text style={s.body}>Cancel</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              style={[s.button, { flex: 1 }]}
              onPress={() =>
                router.push({ pathname: "/verify", params: { id: q.id } })
              }
            >
              <Text style={s.btnText}>Verify</Text>
            </Pressable>
          </>
        ) : joined ? (
          <>
            <View
              style={[
                s.button,
                s.outline,
                s.row,
                { flex: 1, paddingHorizontal: 4, gap: 8 },
              ]}
            >
              <Image
                source={require("@/assets/images/explore/clock.svg")}
                style={{ width: 24, height: 24 }}
              />
              <Text style={[s.muted, { fontFamily: "PoppinsRegular", fontSize: 18 }]}>Pending</Text>
            </View>
            <Pressable style={[s.button, { minWidth: 104 }]} onPress={() => join(q.id)}>
              <Text style={s.btnText}>Cancel</Text>
            </Pressable>
          </>
        ) : (
          <Pressable
            style={[s.button, { flex: 1 }]}
            onPress={() => (season ? join(q.id) : setRequest(true))}
          >
            <Text style={s.btnText}>
              {season ? "Start quest" : "Join"}
            </Text>
          </Pressable>
        )}
      </View>
      {!live && request && (
        <Dialog maxWidth={330} close={() => setRequest(false)}>
          <Text
            style={[s.title, { fontFamily: "PoppinsSemiBold", fontSize: 22 }]}
          >
            Send request?
          </Text>
          <Text style={[s.body, { fontFamily: "InterMedium" }]}>
            Demo only. No request will be sent to the host.
          </Text>
          <Text style={s.muted}>
            Auto-declined if no reply within 48 hours.
          </Text>
          <View style={[s.row, { gap: 8, marginTop: 8 }]}>
            <Pressable
              style={[s.button, s.outline, { flex: 1 }]}
              onPress={() => setRequest(false)}
            >
              <Text style={[s.btnText, { color: "#787878" }]}>Cancel</Text>
            </Pressable>
            <Pressable
              style={[s.button, { flex: 1 }]}
              onPress={() => {
                join(q.id);
                setRequest(false);
              }}
            >
              <Text style={s.btnText}>Request</Text>
            </Pressable>
          </View>
        </Dialog>
      )}
    </View>
  );
}
