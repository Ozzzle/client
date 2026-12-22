import { openInbox, RequestStatus } from "@/components/explore/requests";
import { tabClearance } from "@/styles/tab-bar";
import { router, useFocusEffect } from "expo-router";
import { regions } from "@/components/explore/regions";
import { Piece } from "@/components/explore/piece";
import { codes, monthPieces } from "@/components/explore/verification";
import { Image } from "expo-image";
import { useCallback, useRef, useState } from "react";
import { Pressable, ScrollView, View, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Dialog, More } from "@/components/explore/cards";
import { CatalogStatus } from "@/components/explore/catalog";
import { useQuests } from "@/components/explore/quests";
import { badgeColors, s } from "@/styles/explore";

import { h } from "@/styles/home";
import { MonthSheet, months } from "@/components/explore/month-sheet";
export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { requests, quests, catalog, entries, selectedMonth, selectedYear: year } = useQuests();
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const latest = entries[0]?.time;
  const lastSeen = useRef(latest);
  useFocusEffect(
    useCallback(() => {
      if (latest !== undefined && latest !== lastSeen.current) {
        scroll.current?.scrollTo({ y: 0, animated: false });
      }
      lastSeen.current = latest;
    }, [latest]),
  );
  const now = new Date();
  const month = months[selectedMonth];
  const pieces = monthPieces(entries, new Date(year, selectedMonth, 1));
  const otherMonth =
    year !== now.getFullYear() || selectedMonth !== now.getMonth();

  const [panel, setPanel] = useState<"Month" | "Notifications" | null>(null);
  const close = () => setPanel(null);
  // Only verified activities should populate the map.
  const verifiedCount = pieces.size;
  return (
    <ScrollView
      ref={scroll}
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
            onPress={() => { void requests.refresh(); setPanel("Notifications"); }}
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
              marginTop: 2,
              paddingLeft: 12,
              height: 32,
              alignSelf: "flex-start",
              zIndex: 1,
            },
          ]}
        >
          <Text style={[s.body, { fontFamily: "PoppinsMedium" }]}>
            {month}
            {year !== now.getFullYear() ? " " + year : ""}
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
            marginTop: -8,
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
          <View style={h.progress} pointerEvents="none">
            <Text style={[s.muted, { fontSize: 14, lineHeight: 19 }]}>
              <Text style={{ color: "#2e2e2e", fontFamily: "InterMedium" }}>
                {verifiedCount}
              </Text>{" "}
              / {regions.length} regions
            </Text>
            {otherMonth && !verifiedCount && (
              <Text style={h.hint}>No pieces this month</Text>
            )}
          </View>
        </View>
      </View>
      <View
        style={{
          flexGrow: 1,
          marginTop: 31,
          paddingTop: 32,
          paddingBottom: tabClearance(insets.bottom) + 20,
          borderTopLeftRadius: 22,
          borderTopRightRadius: 22,
          backgroundColor: "#fefefe",
          boxShadow: "0 -4px 18px rgba(0,0,0,.045)",
        }}
      >
        <View style={[s.between, h.heading]}>
          <Text style={s.title}>Popular activities</Text>
          <More label="See all" onPress={() => router.push("/quest")} />
        </View>
        <CatalogStatus catalog={catalog} />
        <View style={{ flexDirection: "row", paddingHorizontal: 20, gap: 10 }}>
          {[...quests]
            .sort((a, b) => b.likes - a.likes)
            .slice(0, 2)
            .map((q) => (
              <Pressable
                accessibilityRole="button"
                style={{ flex: 1 }}
                key={q.id}
                onPress={() =>
                  router.push({ pathname: "/activity", params: { id: q.id } })
                }
              >
                <PhotoTile photo={q.photo} type={q.type} />
                <Text style={h.cardTitle}>{q.title}</Text>
                <Text style={s.meta}>
                  {q.area} ·{" "}
                  {q.date.includes(" – ")
                    ? "until " + q.date.split(" – ")[1]
                    : q.date}
                </Text>
              </Pressable>
            ))}
        </View>
        <Text
          style={[
            s.title,
            { marginHorizontal: 20, marginTop: 34, marginBottom: 14 },
          ]}
        >
          My activities
        </Text>
        {entries.length ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
          >
            {entries.map(({ quest: q, photo, time }) => (
              <Pressable
                accessibilityRole="button"
                key={q.id}
                style={{ width: 153 }}
                onPress={() =>
                  router.push({ pathname: "/record", params: { id: q.id } })
                }
              >
                <PhotoTile photo={photo} type={q.type} />
                <Text style={[h.cardTitle, { fontSize: 14, lineHeight: 18 }]}>
                  {q.title}
                </Text>
                <Text style={[s.meta, { fontSize: 12 }]}>
                  {q.area} ·{" "}
                  {new Date(time).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        ) : (
          <View style={[s.empty, { marginHorizontal: 20 }]}>
            <Text style={s.muted}>Verified activities show up here</Text>
          </View>
        )}
      </View>
      {panel === "Month" ? (
        <MonthSheet close={close} />
      ) : (
        panel && (
          <Dialog close={close}>
            <Text style={s.title}>Notifications</Text>
            {requests.uid && <RequestStatus />}
            {requests.uid && requests.inbox.length ? (
              <More label={"Received requests · " + requests.inbox.length}
                onPress={() => { close(); openInbox(); }} />
            ) : requests.phase === "ready" && <Text style={s.muted}>No pending requests.</Text>}
            <Pressable style={s.button} onPress={close}>
              <Text style={s.btnText}>Close</Text>
            </Pressable>
          </Dialog>
        )
      )}
    </ScrollView>
  );
}
function PhotoTile({
  photo,
  type,
}: {
  photo: string | number;
  type: "Local" | "Tourist" | "Season";
}) {
  return (
    <View style={h.cover}>
      <Image
        source={photo}
        contentFit="cover"
        style={{ position: "absolute", inset: 0 }}
      />
      <View
        style={[
          h.badge,
          {
            backgroundColor: badgeColors[type],
          },
        ]}
      >
        <Text style={h.badgeText}>{type}</Text>
      </View>
    </View>
  );
}
