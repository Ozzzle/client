import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, ScrollView, View, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Dialog, More, Rail } from "@/components/explore/cards";
import { quests } from "@/components/explore/quests";
import { s } from "@/styles/explore";

const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
// Bounds relative to the 359 × 335 Figma map.
const regions = [
  {
    source: require("@/assets/images/explore/Region01.png"),
    bounds: {
      left: "0.000%",
      top: "8.941%",
      width: "39.222%",
      height: "65.416%",
    },
  },
  {
    source: require("@/assets/images/explore/Region02.svg"),
    bounds: {
      left: "73.607%",
      top: "89.383%",
      width: "10.009%",
      height: "10.619%",
    },
  },
  {
    source: require("@/assets/images/explore/Region03.svg"),
    bounds: {
      left: "35.362%",
      top: "0%",
      width: "32.900%",
      height: "45.020%",
    },
  },
  {
    source: require("@/assets/images/explore/Region04.svg"),
    bounds: {
      left: "64.337%",
      top: "2.032%",
      width: "35.612%",
      height: "51.781%",
    },
  },
  {
    source: require("@/assets/images/explore/Region05.svg"),
    bounds: {
      left: "40.323%",
      top: "41.901%",
      width: "27.969%",
      height: "40.050%",
    },
  },
  {
    source: require("@/assets/images/explore/Region06.svg"),
    bounds: {
      left: "69.393%",
      top: "65.555%",
      width: "21.376%",
      height: "19.958%",
    },
  },
  {
    source: require("@/assets/images/explore/Region07.svg"),
    bounds: {
      left: "69.393%",
      top: "48.615%",
      width: "30.607%",
      height: "26.441%",
    },
  },
] as const;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [month, setMonth] = useState(() => months[new Date().getMonth()]);
  const [panel, setPanel] = useState<
    "Month" | "Notifications" | "My activities" | null
  >(null);
  const close = () => setPanel(null);
  // Only verified activities should populate the map.
  const verifiedCount = 0;
  return (
    <ScrollView
      style={[s.screen, { backgroundColor: "#fafafa" }]}
      contentContainerStyle={{ paddingTop: insets.top + 16, flexGrow: 1 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ paddingHorizontal: 20 }}>
        <View style={[s.between, { height: 36 }]}>
          <Image
            source={require("@/assets/images/explore/logo.svg")}
            style={{ width: 104, height: 26 }}
          />
          <Pressable
            accessibilityLabel="Notifications"
            accessibilityRole="button"
            onPress={() => setPanel("Notifications")}
            hitSlop={10}
            style={{ padding: 9 }}
          >
            <Image
              source={require("@/assets/images/explore/bell.svg")}
              style={{ width: 17.4, height: 21.4 }}
            />
          </Pressable>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => setPanel("Month")}
          style={[
            s.row,
            {
              marginTop: 8,
              paddingLeft: 12,
              height: 32,
              alignSelf: "flex-start",
              zIndex: 1,
            },
          ]}
        >
          <Text style={[s.body, { fontFamily: "PoppinsMedium" }]}>{month}</Text>
          <Image
            source={require("@/assets/images/explore/down.svg")}
            style={{ width: 16, height: 16 }}
          />
        </Pressable>
        <View
          accessible
          accessibilityLabel={`Australia, ${verifiedCount} of ${regions.length} regions`}
          style={{
            width: "100%",
            maxWidth: 359,
            alignSelf: "center",
            aspectRatio: 359 / 335,
            marginTop: -14,
          }}
        >
          {regions.map(({ source, bounds }, i) => (
            <Image
              key={i}
              source={source}
              tintColor={i === 0 ? "#eaeaea" : undefined}
              contentFit="fill"
              style={[{ position: "absolute" }, bounds]}
            />
          ))}
          <Text
            style={[
              s.muted,
              {
                fontSize: 14,
                lineHeight: 17,
                position: "absolute",
                bottom: 5,
                alignSelf: "center",
              },
            ]}
          >
            {verifiedCount} / {regions.length} regions
          </Text>
        </View>
      </View>
      <View
        style={{
          flexGrow: 1,
          marginTop: 31,
          paddingVertical: 32,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          backgroundColor: "#fefefe",
          boxShadow: "0 -4px 18px rgba(0,0,0,.045)",
        }}
      >
        <Text style={[s.title, { marginHorizontal: 20, marginBottom: 14 }]}>
          Summer Christmas
        </Text>
        <Rail items={quests.slice(0, 3)} large />
        <View style={[s.section, { marginTop: 60, gap: 16 }]}>
          <View style={s.between}>
            <Text style={s.title}>My activities</Text>
            <More label="View all" onPress={() => setPanel("My activities")} />
          </View>
          <View style={s.empty}>
            <Text style={s.muted}>Verified activities show up here</Text>
          </View>
        </View>
      </View>
      {panel && (
        <Dialog close={close}>
          <Text style={s.title}>{panel}</Text>
          {panel === "Month" ? (
            <View style={s.wrap}>
              {months.map((m) => (
                <Pressable
                  key={m}
                  style={[s.chip, month === m && s.selected]}
                  onPress={() => {
                    setMonth(m);
                    close();
                  }}
                >
                  <Text style={s.body}>{m}</Text>
                </Pressable>
              ))}
            </View>
          ) : (
            <Text style={s.muted}>
              {panel === "Notifications"
                ? "No notifications yet."
                : "Verified activities show up here"}
            </Text>
          )}
          <Pressable style={s.button} onPress={close}>
            <Text style={s.btnText}>Close</Text>
          </Pressable>
        </Dialog>
      )}
    </ScrollView>
  );
}
