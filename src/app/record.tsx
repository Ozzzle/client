import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuests } from "@/components/explore/quests";
import { codes, monthPieces } from "@/components/explore/verification";
import { frame, Framed } from "@/components/explore/photo-editor";
import { Action, Header, Footer, monthName } from "@/components/explore/flow";
import { Badge } from "@/components/explore/cards";
import { v } from "@/styles/verify";
import { s, orange } from "@/styles/explore";

export default function RecordScreen() {
  const { id, fresh } = useLocalSearchParams<{ id: string; fresh?: string }>();
  const { entries } = useQuests();
  const insets = useSafeAreaInsets();
  const screen = useWindowDimensions();
  const entry = entries.find((e) => e.quest.id === id);
  const home = () => router.dismissTo("/home");
  if (!entry)
    return (
      <View style={[v.root, v.pad, { justifyContent: "center" }]}>
        <Text style={v.title}>No record in this session</Text>
        <Action title="See my map" press={home} />
      </View>
    );
  const { quest: q, photo, note, time, crop, demo } = entry;
  const date = new Date(time);
  const month = monthName(time);
  const count = monthPieces(entries, date).size;
  const piece = codes.includes(q.region);
  const duplicate = monthPieces(
    entries.filter((e) => e.time < time),
    date,
  ).has(q.region);
  const earned = piece && !duplicate;
  if (fresh) {
    const width = Math.min(screen.width, 480);
    const height = screen.height - insets.top - insets.bottom;
    const size = Math.min(250, width * 0.65, height * 0.29);
    const titleSize = Math.min(36, (width - 40) / 9.8);
    return (
      <ScrollView
        style={v.root}
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: 20,
          paddingTop: Math.max(insets.top + 36, screen.height * 0.176),
          paddingBottom: Math.max(insets.bottom + 18, screen.height * 0.096),
        }}
      >
        <View style={{ alignItems: "center" }}>
          {earned && sparks.map(([left, top, side, angle], index) => (
            <View
              key={index}
              pointerEvents="none"
              style={{
                position: "absolute",
                left: `${left}%`,
                top: top * size,
                width: side,
                height: side,
                backgroundColor: index % 2 ? "#FFE1B0" : orange,
                borderRadius: 2,
                transform: [{ rotate: `${angle}deg` }],
              }}
            />
          ))}
          <Text style={result.badge}>
            {demo ? "Demo · " : ""}{earned ? "New piece" : "Activity saved"}
          </Text>
          <View style={{ height: size * 0.872, justifyContent: "center", marginVertical: 25 }}>
            <Framed
              photo={photo}
              region={q.region}
              crop={crop}
              size={Math.min(size, size * 0.872 * Math.max(1, frame(q.region).aspect))}
            />
          </View>
          <Text style={[result.title, { fontSize: titleSize, lineHeight: titleSize * 1.15 }]}>
            {earned ? q.region + " piece found!" : "Activity saved!"}
          </Text>
          <Text style={result.caption}>
            {q.title} {piece ? "is now on your map." : "was added to My activities."}
          </Text>
          {duplicate && (
            <Text style={[v.note, { marginTop: 8, textAlign: "center" }]}>
              You already collected this region this month.
            </Text>
          )}
        </View>
        <View style={{ flex: 1, minHeight: 40 }} />
        <View style={{ paddingHorizontal: 20, gap: 8 }}>
          <View style={s.between}>
            <Text style={result.progress}>{month} puzzle</Text>
            <Text style={result.progress}>{count} / {codes.length}</Text>
          </View>
          <View style={s.row} accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, max: codes.length, now: count }}>
            {codes.map((code, i) => (
              <View key={code} style={[result.segment, i < count && { backgroundColor: orange }]} />
            ))}
          </View>
        </View>
        <View style={{ flexDirection: "row", gap: 8, marginTop: 24 }}>
          <Pressable
            accessibilityRole="button"
            style={[result.action, result.outline]}
            onPress={() => router.replace({ pathname: "/record", params: { id } })}
          >
            <Text style={[result.actionLabel, { color: orange, fontFamily: "PoppinsRegular" }]}>
              View record
            </Text>
          </Pressable>
          <Pressable accessibilityRole="button" style={result.action} onPress={home}>
            <Text style={result.actionLabel}>See my map</Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  return (
    <View style={v.root}>
      <Header
        title="My record"
        back={() => (router.canGoBack() ? router.back() : home)}
      />
      <ScrollView contentContainerStyle={v.pad}>
        <View
          style={{
            borderRadius: 20,
            overflow: "hidden",
            aspectRatio: 1.05,
            padding: 14,
          }}
        >
          <Image
            source={photo}
            style={{ position: "absolute", inset: 0 }}
            contentFit="cover"
          />
          <Badge type={q.type} />
        </View>
        <Text style={v.title}>{q.title}</Text>
        <Text style={v.note}>
          {demo ? "Demo saved" : "Verified"} on{" "}
          {date.toLocaleDateString("en-AU", { month: "short", day: "numeric" })}
        </Text>
        <Text style={v.note}>
          {q.area}, {q.region}
        </Text>
        <Text style={v.note}>
          {q.region}
          {piece ? " piece" : ""} · {month}
        </Text>
        {!!note && (
          <View
            style={[
              v.alert,
              {
                backgroundColor: "#faf9f6",
                alignItems: "flex-start",
                flexDirection: "column",
              },
            ]}
          >
            <Text style={v.note}>My note</Text>
            <Text style={v.label}>{note}</Text>
          </View>
        )}
        <Text style={v.note}>
          Only you can see this record. This preview lasts until you reload.
        </Text>
      </ScrollView>
      <Footer>
        <Action
          title="View quest"
          secondary
          press={() =>
            router.dismissTo({ pathname: "/activity", params: { id } })
          }
        />
      </Footer>
    </View>
  );
}
const sparks = [
  [29, -0.19, 10, 45], [25, 0.19, 8, -23], [-1, 0.44, 7, 28],
  [95, 0.30, 12, 14], [96, 0.71, 9, 38], [71, 1.1, 10, -31],
] as const;

const result = StyleSheet.create({
  badge: {
    backgroundColor: orange, color: "white", borderRadius: 18,
    paddingHorizontal: 16, paddingVertical: 6, overflow: "hidden",
    fontFamily: "PoppinsSemiBold", fontSize: 14, lineHeight: 18,
  },
  title: {
    color: orange, fontFamily: "PoppinsBold", textAlign: "center", letterSpacing: -0.2,
  },
  caption: {
    color: orange, fontFamily: "InterRegular", textAlign: "center", fontSize: 17, lineHeight: 23,
  },
  progress: { color: orange, fontFamily: "InterMedium", fontSize: 14, lineHeight: 20 },
  segment: { flex: 1, height: 8, borderRadius: 4, backgroundColor: "#EBEBEB" },
  action: {
    flex: 1, minHeight: 50, backgroundColor: orange, borderRadius: 26,
    alignItems: "center", justifyContent: "center", paddingHorizontal: 6,
  },
  outline: { backgroundColor: "white", borderWidth: 2, borderColor: "#FFC694" },
  actionLabel: {
    fontFamily: "PoppinsMedium", fontSize: 18, letterSpacing: -0.3, color: "white", textAlign: "center",
  },
});
