import { Image } from "expo-image";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { ReactNode } from "react";
import { v } from "@/styles/verify";
export function Header({
  title,
  back,
  creation = false,
}: {
  title: string;
  back: () => void;
  creation?: boolean;
}) {
  const { top } = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: top }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        style={[
          v.header,
          creation && { minHeight: 44, gap: 6, paddingHorizontal: 14 },
        ]}
        onPress={back}
      >
        <Image
          source={
            creation
              ? require("@/assets/images/chat/back.svg")
              : require("@/assets/images/explore/back.svg")
          }
          style={
            creation ? { width: 22, height: 22 } : { width: 20, height: 20 }
          }
        />
        <Text
          style={[
            v.title,
            creation && { fontSize: 22, letterSpacing: -0.3, color: "#2e2e2e" },
          ]}
        >
          {title}
        </Text>
      </Pressable>
    </View>
  );
}
export function Footer({
  children,
  row = false,
}: {
  children: ReactNode;
  row?: boolean;
}) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View
      style={[
        v.footer,
        { paddingBottom: bottom + 16 },
        row && { flexDirection: "row" },
      ]}
    >
      {children}
    </View>
  );
}
export function Action({
  title,
  press,
  secondary = false,
  flex = false,
  disabled = false,
  icon,
}: {
  title: string;
  press: () => void;
  secondary?: boolean;
  flex?: boolean;
  disabled?: boolean;
  icon?: number;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={({ pressed }) => [
        v.button,
        secondary && v.secondary,
        flex && { flex: 1 },
        { opacity: disabled ? 0.42 : pressed ? 0.7 : 1 },
      ]}
      onPress={press}
    >
      {icon && (
        <Image
          source={icon}
          style={{ width: 18, height: 18 }}
          tintColor={secondary ? "#666" : "white"}
        />
      )}
      <Text
        style={[
          v.label,
          {
            color: secondary ? "#555" : "white",
            fontFamily: secondary ? "InterRegular" : "InterMedium",
          },
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}
export function Notice({ text }: { text: string }) {
  return (
    <View style={v.alert}>
      <Image
        source={require("@/assets/images/verify/Shield.svg")}
        style={{ width: 18, height: 18 }}
      />
      <Text style={[v.note, { color: "#885419", flex: 1 }]}>{text}</Text>
    </View>
  );
}
export const monthName = (time: number) =>
  new Date(time).toLocaleString("en-AU", { month: "long" });
