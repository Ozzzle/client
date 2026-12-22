import type { Listing } from "../create/model";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import type { ReactNode } from "react";
import { badgeColors, s } from "@/styles/explore";
import { type Quest, useQuests } from "./quests";

export function LikeStatus({ showLoading = false }: { showLoading?: boolean }) {
  const { likeStatus, retryLikes, guest } = useQuests();
  if (likeStatus === "error")
    return (
      <Pressable accessibilityRole="button" onPress={retryLikes} style={{ padding: 12 }}>
        <Text style={s.muted}>Couldn’t sync likes. Tap to retry.</Text>
      </Pressable>
    );
  if (!showLoading) return null;
  if (likeStatus === "loading") return <Text style={s.muted}>Loading likes…</Text>;
  return guest ? <Text style={s.muted}>Guest likes last for this session only.</Text> : null;
}

export function Badge({ type }: { type: Quest["type"] }) {
  return (
    <View
      style={[
        s.badge,
        {
          backgroundColor: badgeColors[type],
        },
      ]}
    >
      <Text style={s.badgeText}>{type}</Text>
    </View>
  );
}

export function Card({
  item,
  grid = false,
  ended = false,
  large = false,
}: {
  item: Listing;
  grid?: boolean;
  ended?: boolean;
  large?: boolean;
}) {
  const { likes, like, likeBusy } = useQuests();
  const liked = likes.includes(item.id);
  const date =
    !("host" in item) && item.date.includes(" – ")
      ? "until " + item.date.split(" – ")[1]
      : item.date;
  return (
    <View style={{ width: grid ? "47.5%" : large ? 174 : 153 }}>
      <Pressable
        accessibilityRole="button"
        onPress={() =>
          router.push({ pathname: "/activity", params: { id: item.id } })
        }
      >
        <View
          style={{
            aspectRatio: grid ? 170 / 130 : 1.5,
            borderRadius: grid ? 16 : 12,
            overflow: "hidden",
            backgroundColor: "#eee",
            padding: 8,
          }}
        >
          <Image
            source={item.photo}
            style={{ position: "absolute", inset: 0 }}
            contentFit="cover"
          />
          <Badge type={item.type} />
        </View>
        <Text
          style={[
            s.name,
            !grid && {
              fontSize: large ? 16.5 : 14.4,
              lineHeight: large ? 20 : 18,
              letterSpacing: -0.38,
            },
          ]}
        >
          {item.title}
        </Text>
        <Text style={s.meta}>
          {"host" in item && !item.serverId ? "Preview · " : ""}
          {ended ? "Ended · " : ""}
          {item.region} · {date}
        </Text>
      </Pressable>
      {grid && (
        <View
          pointerEvents="box-none"
          style={{
            position: "absolute",
            width: "100%",
            aspectRatio: 170 / 130,
          }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={"Like " + item.title}
            hitSlop={6}
            disabled={likeBusy(item.id)}
            accessibilityState={{ selected: liked, busy: likeBusy(item.id) }}
            onPress={() => like(item.id)}
            style={s.heart}
          >
            <Image
              style={{ width: 20, height: 20 }}
              source={
                liked
                  ? require("@/assets/images/explore/liked.svg")
                  : require("@/assets/images/explore/heart.svg")
              }
            />
          </Pressable>
        </View>
      )}
    </View>
  );
}
export function Rail({
  items,
  large = false,
}: {
  items: Quest[];
  large?: boolean;
}) {
  return (
    <ScrollView
      horizontal
      style={{ flexGrow: 0 }}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 20, gap: large ? 12 : 8 }}
    >
      {items.map((item) => (
        <Card key={item.id} item={item} large={large} />
      ))}
    </ScrollView>
  );
}
export function More({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={8}
      style={s.row}
      onPress={onPress}
    >
      <Text style={[s.body, { fontSize: 14 }]}>{label}</Text>
      <Image
        source={require("@/assets/images/explore/right.svg")}
        style={{ width: 16, height: 16 }}
      />
    </Pressable>
  );
}
export function Dialog({
  children,
  close,
  maxWidth = 362,
}: {
  children: ReactNode;
  close: () => void;
  maxWidth?: number;
}) {
  return (
    <Modal transparent animationType="fade" onRequestClose={close}>
      <View style={s.dim}>
        <Pressable
          accessibilityLabel="Dismiss"
          onPress={close}
          style={{ position: "absolute", inset: 0 }}
        />
        <View style={[s.dialog, { maxWidth, maxHeight: "95%" }]}>
          <ScrollView contentContainerStyle={{ gap: 12 }}>
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
