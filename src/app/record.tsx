import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuests } from "@/components/explore/quests";
import { codes, monthPieces } from "@/components/explore/verification";
import { Framed } from "@/components/explore/photo-editor";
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
  if (fresh)
    return (
      <View style={v.root}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, backgroundColor: orange }}
        >
          <View
            style={{
              paddingTop: insets.top + 38,
              alignItems: "center",
              gap: 30,
              paddingBottom: 60,
            }}
          >
            {[8, 30, 55, 78, 92, 15, 86].map((left, i) => (
              <View
                key={left}
                style={{
                  position: "absolute",
                  left: `${left}%`,
                  top: [25, 73, 23, 106, 56, 295, 277][i],
                  backgroundColor: "#fff3d7",
                  width: i % 2 ? 7 : 11,
                  height: 10,
                  borderRadius: 2,
                  transform: [{ rotate: i * 31 + "deg" }],
                }}
              />
            ))}
            <Text
              style={[
                v.label,
                {
                  backgroundColor: "white",
                  borderRadius: 20,
                  fontSize: 13,
                  paddingHorizontal: 16,
                  paddingVertical: 6,
                },
              ]}
            >
              {demo ? "Demo · " : ""}
              {earned ? "New piece" : "Activity saved"}
            </Text>
            <Framed
              photo={photo}
              region={q.region}
              crop={crop}
              size={Math.min(330, screen.width * 0.74, screen.height * 0.39)}
              border="white"
            />
          </View>
          <View
            style={{
              flexGrow: 1,
              backgroundColor: "white",
              borderTopLeftRadius: 32,
              borderTopRightRadius: 32,
              padding: 22,
              gap: 14,
              paddingTop: 34,
            }}
          >
            <Text
              style={{
                fontFamily: "LuckiestGuy-Regular",
                color: orange,
                fontSize: 30,
                textAlign: "center",
              }}
            >
              {earned ? q.region + " piece found!" : "Activity saved!"}
            </Text>
            <Text style={[v.label, { textAlign: "center" }]}>
              {q.title}{" "}
              {piece ? "is now on your map." : "was added to My activities."}
            </Text>
            {duplicate && (
              <Text style={v.note}>
                You already collected this region this month.
              </Text>
            )}
            <View style={[s.between, { marginTop: 12 }]}>
              <Text style={v.note}>{month} puzzle</Text>
              <Text style={v.label}>{count} / 7</Text>
            </View>
            <View style={s.row}>
              {codes.map((code, i) => (
                <View
                  key={code}
                  style={{
                    flex: 1,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: i < count ? orange : "#eee",
                  }}
                />
              ))}
            </View>
          </View>
        </ScrollView>
        <Footer row>
          <Action
            title="View record"
            flex
            secondary
            press={() =>
              router.replace({ pathname: "/record", params: { id } })
            }
          />
          <Action title="See my map" flex press={home} />
        </Footer>
      </View>
    );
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
