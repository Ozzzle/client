import { Image } from "expo-image";
import { useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { h } from "@/styles/home";
import { regions } from "./regions";
import { useQuests } from "./quests";
import { monthPieces } from "./verification";

export const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(
  " ",
);
export function MonthSheet({ close }: { close: () => void }) {
  const { entries, selectedMonth, selectedYear, setMonth } = useQuests();
  const [year, setYear] = useState(selectedYear);
  const currentYear = new Date().getFullYear();
  const { bottom } = useSafeAreaInsets();
  return (
    <Modal transparent animationType="fade" onRequestClose={close}>
      <View style={h.dim}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
          onPress={close}
          style={{ position: "absolute", inset: 0 }}
        />
        <View style={h.sheet}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            onPress={close}
            hitSlop={8}
            style={h.handle}
          />
          <View style={h.year}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Previous year"
              style={h.circle}
              onPress={() => setYear(year - 1)}
            >
              <Image
                source={require("@/assets/images/year-prev.svg")}
                style={{ width: 22, height: 22 }}
              />
            </Pressable>
            <Text style={h.yearText}>{year}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Next year"
              disabled={year >= currentYear}
              style={h.circle}
              onPress={() => setYear(year + 1)}
            >
              <Image
                source={require("@/assets/images/year-next.svg")}
                tintColor={year >= currentYear ? "#c8c8c8" : "#2e2e2e"}
                style={{ width: 22, height: 22 }}
              />
            </Pressable>
          </View>
          <ScrollView
            contentContainerStyle={{
              gap: 10,
              paddingBottom: Math.max(36, bottom + 8),
              paddingTop: 4,
            }}
          >
            {[0, 3, 6, 9].map((start) => (
              <View key={start} style={{ flexDirection: "row", gap: 8 }}>
                {months.slice(start, start + 3).map((name, i) => {
                  const index = start + i;
                  const active =
                    year === selectedYear && index === selectedMonth;
                  const count = monthPieces(
                    entries,
                    new Date(year, index, 1),
                  ).size;
                  return (
                    <Pressable
                      key={name}
                      accessibilityRole="button"
                      accessibilityLabel={
                        name +
                        " " +
                        year +
                        ", " +
                        count +
                        " of " +
                        regions.length +
                        " regions"
                      }
                      accessibilityState={{ selected: active }}
                      onPress={() => {
                        setMonth(index, year);
                        close();
                      }}
                      style={({ pressed }) => [
                        h.month,
                        active && h.filled,
                        pressed && { opacity: 0.72 },
                      ]}
                    >
                      <Text style={[h.label, active && { color: "white" }]}>
                        {name}
                      </Text>
                      <Text style={[h.count, active && { color: "white" }]}>
                        {count ? count + "/" + regions.length : "–"}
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
  );
}
