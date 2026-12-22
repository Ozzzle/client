import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { View, Pressable, ScrollView, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { s, orange } from "@/styles/explore";
import { v } from "@/styles/verify";
import { Badge, Rail } from "../explore/cards";
import { useQuests } from "../explore/quests";
import { Footer } from "../explore/flow";
import {
  formatDay,
  formatDates,
  radiusLabel,
  todayAt,
  verificationDeadline,
  type HostedQuest,
} from "./model";

function Info({ icon, text }: { icon: number; text: string }) {
  return (
    <View style={s.row}>
      <Image source={icon} style={{ width: 20, height: 20 }} />
      <Text style={[s.muted, { flex: 1 }]}>{text}</Text>
    </View>
  );
}
export function HostedDetail({
  quest: q,
  back,
}: {
  quest: HostedQuest;
  back: () => void;
}) {
  const { top } = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const { start } = q.dates;
  const lastDay = verificationDeadline(q.dates);
  const today = todayAt(q.place);
  const { quests } = useQuests();
  const others = quests.filter((item) => item.region === q.region).slice(0, 3);
  return (
    <View style={v.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 28 }}
      >
        <View
          style={{
            aspectRatio: 402 / 290,
            justifyContent: "space-between",
            paddingHorizontal: 20,
            paddingTop: top + 16,
            paddingBottom: 16,
            backgroundColor: "#444",
          }}
        >
          <Pressable
            disabled={q.photos.length === 1}
            accessibilityRole="button"
            accessibilityLabel="Next photo"
            onPress={() => setIndex((index + 1) % q.photos.length)}
            style={{ position: "absolute", inset: 0 }}
          >
            <Image
              source={q.photos[index]}
              contentFit="cover"
              style={{ position: "absolute", inset: 0 }}
            />
          </Pressable>
          <Pressable
            onPress={back}
            accessibilityRole="button"
            hitSlop={8}
            style={[
              s.row,
              {
                alignSelf: "flex-start",
                backgroundColor: "rgba(0,0,0,.40)",
                paddingRight: 10,
                paddingVertical: 4,
                borderRadius: 18,
              },
            ]}
          >
            <Image
              source={require("@/assets/images/create/return.svg")}
              style={{ width: 22, height: 22 }}
            />
            <Text style={[s.body, { color: "white" }]}>Back</Text>
          </Pressable>
          <View pointerEvents="none" style={s.between}>
            <Badge type={q.type} />
            <Text
              style={[
                v.note,
                {
                  color: "white",
                  borderRadius: 14,
                  backgroundColor: "rgba(0,0,0,.46)",
                  paddingHorizontal: 10,
                  paddingVertical: 2,
                },
              ]}
            >
              {index + 1}/{q.photos.length}
            </Text>
          </View>
        </View>
        <View style={[s.section, { marginTop: 22, gap: 12 }]}>
          <View style={v.alert}>
            <Image
              source={require("@/assets/images/create/posted.svg")}
              style={{ width: 18, height: 18 }}
            />
            <Text style={[v.note, { color: "#885419", flex: 1 }]}>
              {q.serverId ? "Published! Your quest is public." : "Preview only. This disappears when you reload."}
            </Text>
          </View>
          <Text style={[v.title, { fontSize: 22 }]}>{q.title}</Text>
          <Text style={s.body}>{q.description}</Text>
          <View style={{ gap: 7 }}>
            <Info
              icon={require("@/assets/images/create/location.svg")}
              text={
                q.area +
                " (" +
                q.region +
                ") · " +
                radiusLabel(q.radius) +
                " radius"
              }
            />
            <Info
              icon={require("@/assets/images/create/date.svg")}
              text={formatDates(q.dates, true)}
            />
            <Info
              icon={require("@/assets/images/create/members.svg")}
              text={
                "0 of " +
                q.spots +
                (q.spots === 1 ? " spot" : " spots") +
                " filled, host not counted"
              }
            />
            <Text style={v.note}>
              {q.level} · {q.tags}
            </Text>
          </View>
          <Text style={[s.title, { marginTop: 22, color: "#b96900" }]}>
            How to verify
          </Text>
          <View style={{ gap: 6 }}>
            <Text style={s.muted}>• {q.proof}</Text>
            <Text style={s.muted}>
              • Verification window · {formatDates({ start, end: lastDay })}
            </Text>
            <Text style={s.muted}>• Each member verifies their own piece</Text>
          </View>
          <View style={[s.between, { marginTop: 22 }]}>
            <Text style={s.title}>Members</Text>
            <Text style={s.muted}>0/{q.spots} spots</Text>
          </View>
          <View style={[s.row, { gap: 10 }]}>
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: 28,
                backgroundColor: "#f5a59b",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={[v.title, { color: "white" }]}>
                {Array.from(q.host.name)[0]}
              </Text>
              <Text
                style={{
                  position: "absolute",
                  right: 0,
                  bottom: 0,
                  borderRadius: 10,
                  backgroundColor: orange,
                  color: "white",
                  width: 20,
                  textAlign: "center",
                  lineHeight: 20,
                }}
              >
                H
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={v.label}>
                {q.host.name}{" "}
                <Text
                  style={[
                    v.note,
                    { color: q.type === "Tourist" ? "#387ac9" : "#965500" },
                  ]}
                >
                  {q.type}
                </Text>
              </Text>
              <Text style={s.muted}>{q.host.bio || "Quest host"}</Text>
            </View>
          </View>
        </View>
        <View
          style={{
            borderTopWidth: 10,
            borderColor: "#fafafa",
            marginTop: 30,
            paddingTop: 24,
          }}
        >
          <View style={[s.between, { marginHorizontal: 20, marginBottom: 14 }]}>
            <Text style={s.title}>Similar quests</Text>
            <Pressable
              accessibilityRole="button"
              style={s.row}
              onPress={() => router.dismissTo("/quest")}
            >
              <Text style={v.note}>More quests</Text>
              <Image
                source={require("@/assets/images/create/more.svg")}
                style={{ width: 16, height: 16 }}
              />
            </Pressable>
          </View>
          <Rail items={others} />
        </View>
      </ScrollView>
      <Footer>
        <View style={[v.button, { backgroundColor: "#f1efeb" }]}>
          <Text style={[v.label, { color: "#8f8a82" }]}>
            {start > today
              ? "Verify from " + formatDay(start)
              : today > lastDay
                ? "Ended"
                : q.serverId ? "Published" : "Demo · Preview only"}
          </Text>
        </View>
      </Footer>
    </View>
  );
}
