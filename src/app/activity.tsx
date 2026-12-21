import { HostedDetail } from "@/components/create/hosted-detail";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Linking, Pressable, ScrollView, View, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Badge, Dialog, More, Rail } from "@/components/explore/cards";
import { quests, useQuests } from "@/components/explore/quests";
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
  const q = quests.find((item) => item.id === id);
  const { hosted, entries, likes, active, join, like, chat, startDemo } =
    useQuests();
  const [request, setRequest] = useState(false);
  const insets = useSafeAreaInsets();
  const mine = hosted.find((item) => item.id === id);
  if (mine) return <HostedDetail key={mine.id} quest={mine} back={back} />;
  if (!q)
    return (
      <View style={[s.screen, { justifyContent: "center", padding: 20 }]}>
        <Text style={s.title}>Quest unavailable</Text>
        <More label="Back" onPress={back} />
      </View>
    );
  const season = q.type === "Season",
    joined = active.includes(q.id),
    liked = likes.includes(q.id);
  const room = chat.rooms[q.id];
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
          <View style={s.row}>
            <Image
              source={require("@/assets/images/explore/pin.svg")}
              style={{ width: 20, height: 20 }}
            />
            <Text style={s.muted}>
              {q.area} ({q.region}) · 500m radius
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
          <Pressable
            accessibilityRole="link"
            onPress={() => Linking.openURL(q.official)}
          >
            <Text style={[s.body, { textDecorationLine: "underline" }]}>
              Official visitor guide ↗
            </Text>
          </Pressable>
          {rules.map((rule) => (
            <View style={[s.row, { gap: 10 }]} key={rule}>
              <Image
                source={require("@/assets/images/explore/dot.svg")}
                style={{ width: 4, height: 4 }}
              />
              <Text style={[s.muted, { flex: 1 }]}>{rule}</Text>
            </View>
          ))}
        </View>
        {!season && (
          <View style={[s.section, { marginTop: 36, gap: 10 }]}>
            <View style={s.between}>
              <Text style={s.title}>Members</Text>
              <Text style={s.muted}>{room ? "3/4" : "2/4"}</Text>
            </View>
            {(room ? ["Sadie", "David", "You"] : ["Sadie", "David"]).map(
              (name, i) => (
                <View key={name} style={[s.row, { gap: 8 }]}>
                  <View
                    style={{
                      width: 58,
                      height: 58,
                      borderRadius: 29,
                      backgroundColor: "#aaa",
                    }}
                  >
                    {i === 0 && (
                      <Text
                        style={{
                          position: "absolute",
                          bottom: 0,
                          right: 0,
                          backgroundColor: orange,
                          color: "white",
                          borderRadius: 10,
                          width: 20,
                          lineHeight: 20,
                          textAlign: "center",
                        }}
                      >
                        H
                      </Text>
                    )}
                  </View>
                  <View>
                    <Text style={[s.body, { fontFamily: "InterMedium" }]}>
                      {name}{" "}
                      <Text style={{ fontSize: 13, color: orange }}>
                        {i === 0 ? q.type : i === 1 ? "Local" : ""}
                      </Text>
                    </Text>
                    <Text style={s.body}>
                      {i === 2 ? "Joined · Demo" : "Hello! I’m " + name + "."}
                    </Text>
                  </View>
                </View>
              ),
            )}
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
          <Rail items={others} />
        </View>
      </ScrollView>
      {joined && !season && !room && (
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
      <View style={[s.footer, { paddingHorizontal: 24, paddingBottom: insets.bottom + 16 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Like quest"
          accessibilityState={{ selected: liked }}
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
            {q.likes + Number(liked)}
          </Text>
        </Pressable>
        {room ? (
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
      {request && (
        <Dialog maxWidth={330} close={() => setRequest(false)}>
          <Text
            style={[s.title, { fontFamily: "PoppinsSemiBold", fontSize: 22 }]}
          >
            Send request?
          </Text>
          <Text style={[s.body, { fontFamily: "InterMedium" }]}>
            A group chat opens once the host accepts.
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
