import { router } from "expo-router";
import { regions } from "@/components/explore/regions";
import { Piece } from "@/components/explore/piece";
import { codes, monthPieces } from "@/components/explore/verification";
import { Image } from "expo-image";
import { useState } from "react";
import { Modal, Pressable, ScrollView, View, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Dialog, More, Rail } from "@/components/explore/cards";
import { quests, useQuests } from "@/components/explore/quests";
import { s } from "@/styles/explore";

import { h } from "@/styles/home";
const months =
  "January February March April May June July August September October November December".split(
    " ",
  );
export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { entries, selectedMonth, setMonth } = useQuests();
  const year = new Date().getFullYear();
  const month = months[selectedMonth];
  const pieces = monthPieces(entries, new Date(year, selectedMonth, 1));
  const records = entries.filter(
    (e) =>
      new Date(e.time).getFullYear() === year &&
      new Date(e.time).getMonth() === selectedMonth,
  );

  const [panel, setPanel] = useState<
    "Month" | "Notifications" | "My activities" | null
  >(null);
  const close = () => setPanel(null);
  // Only verified activities should populate the map.
  const verifiedCount = pieces.size;
  const list = (all: boolean) =>
    (all ? entries : records).map(({ quest: q, photo, demo }) => (
      <Pressable
        key={q.id}
        style={[s.row, { gap: 12 }]}
        onPress={() => {
          close();
          router.push({ pathname: "/record", params: { id: q.id } });
        }}
      >
        <Image
          source={photo}
          style={{ width: 66, height: 54, borderRadius: 10 }}
        />
        <View style={{ flex: 1 }}>
          <Text style={s.body}>{q.title}</Text>
          <Text style={s.muted}>
            {demo ? "Demo · " : ""}
            {q.area} ({q.region})
          </Text>
        </View>
      </Pressable>
    ));
  return (
    <ScrollView
      style={[s.screen, { backgroundColor: "#fafafa" }]}
      contentContainerStyle={{ paddingTop: insets.top + 12, flexGrow: 1 }}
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
            style={h.circle}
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
          <Text style={[s.body, { fontFamily: "PoppinsMedium" }]}>
            {month.slice(0, 3)}
          </Text>
          <Image
            source={require("@/assets/images/explore/down.svg")}
            style={{ width: 16, height: 16 }}
          />
        </Pressable>
        <View
          accessible={verifiedCount === 0}
          accessibilityLabel={`Australia, ${verifiedCount} of ${regions.length} regions`}
          style={{
            width: "100%",
            maxWidth: 359,
            alignSelf: "center",
            aspectRatio: 359 / 335,
            marginTop: -14,
          }}
        >
          {regions.map(({ source, bounds }, i) => {
            const entry = pieces.get(codes[i]);
            return (
              <View
                key={i}
                pointerEvents={entry ? "auto" : "none"}
                style={[{ position: "absolute" }, bounds]}
              >
                {entry ? (
                  <Pressable
                    style={{ flex: 1 }}
                    accessibilityRole="button"
                    accessibilityLabel={`View ${entry.quest.title} record`}
                    onPress={() =>
                      router.push({
                        pathname: "/record",
                        params: { id: entry.quest.id },
                      })
                    }
                  >
                    <Piece
                      mask={source}
                      photo={entry.photo}
                      crop={entry.crop}
                    />
                  </Pressable>
                ) : (
                  <Image
                    source={source}
                    tintColor={i === 0 ? "#eaeaea" : undefined}
                    contentFit="fill"
                    style={{ position: "absolute", inset: 0 }}
                  />
                )}
              </View>
            );
          })}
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
        <View style={[s.between, h.heading]}>
          <Text style={h.title}>Summer Christmas</Text>
          <More label="See all" onPress={() => router.push("/quest")} />
        </View>
        <Rail items={quests.slice(0, 3)} large />
        <View style={[s.section, { marginTop: 60, gap: 16 }]}>
          <View style={s.between}>
            <Text style={s.title}>My activities</Text>
            <More label="View all" onPress={() => setPanel("My activities")} />
          </View>
          {records.length ? (
            list(false)
          ) : (
            <View style={s.empty}>
              <Text style={s.muted}>Verified activities show up here</Text>
            </View>
          )}
        </View>
      </View>
      {panel === "Month" ? (
        <Modal transparent animationType="fade" onRequestClose={close}>
          <View style={h.dim}>
            <Pressable
              accessibilityLabel="Dismiss"
              onPress={close}
              style={{ position: "absolute", inset: 0 }}
            />
            <View style={h.dialog}>
              <ScrollView contentContainerStyle={{ padding: 20, gap: 10 }}>
                <View style={[s.between, { marginBottom: 6 }]}>
                  <Text style={h.title}>Select month · {year}</Text>
                  <Pressable
                    accessibilityLabel="Close"
                    accessibilityRole="button"
                    onPress={close}
                    style={h.circle}
                  >
                    <Text style={h.cross}>×</Text>
                  </Pressable>
                </View>
                {[0, 4, 8].map((start) => (
                  <View key={start} style={{ flexDirection: "row", gap: 8 }}>
                    {months.slice(start, start + 4).map((name, i) => {
                      const index = start + i;
                      const active = selectedMonth === index;
                      return (
                        <Pressable
                          key={name}
                          accessibilityRole="button"
                          accessibilityLabel={name}
                          accessibilityState={{ selected: active }}
                          onPress={() => {
                            setMonth(index);
                            close();
                          }}
                          style={({ pressed }) => [
                            h.month,
                            active && h.filled,
                            pressed && { opacity: 0.7 },
                          ]}
                        >
                          <Text
                            style={[h.lead, active && { color: "#332309" }]}
                          >
                            {name.slice(0, 3)}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                ))}
              </ScrollView>
            </View>
          </View>
        </Modal>
      ) : (
        panel && (
          <Dialog close={close}>
            <Text style={s.title}>{panel}</Text>
            {panel === "My activities" && entries.length ? (
              list(true)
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
        )
      )}
    </ScrollView>
  );
}
