import { Image } from "expo-image";
import { Pressable, Text, View } from "react-native";
import { c } from "@/styles/chat";
import { s } from "@/styles/explore";
import type { ReactNode } from "react";
export function Avatar({ name }: { name: string }) {
  return (
    <View
      style={[
        c.avatar,
        {
          backgroundColor:
            name === "Sadie"
              ? "#fac155"
              : name === "David"
                ? "#9cbfff"
                : "#f3a6a0",
        },
      ]}
    >
      <Text style={[c.label, { color: "white" }]}>{name[0]}</Text>
    </View>
  );
}
export function Pill({
  label,
  press,
  primary = false,
}: {
  label: string;
  press: () => void;
  primary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [
        c.pill,
        primary && c.primary,
        pressed && { opacity: 0.65 },
      ]}
      onPress={press}
    >
      <Text style={[c.label, { color: primary ? "white" : "#585852" }]}>
        {label}
      </Text>
    </Pressable>
  );
}
export function NoticeCard({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children: ReactNode;
}) {
  return (
    <View style={c.card}>
      <View style={[s.row, { gap: 8 }]}>
        <View style={[c.avatar, c.primary, { width: 26, height: 26 }]}>
          <Image
            source={require("@/assets/images/chat/puzzle.svg")}
            style={{ width: 15, height: 15 }}
          />
        </View>
        <Text style={[c.label, { color: "#ad5f00" }]}>Ozzzle</Text>
      </View>
      <Text style={[c.label, { fontSize: 16, marginTop: 3 }]}>{title}</Text>
      <Text style={c.small}>{body}</Text>
      {children}
    </View>
  );
}
