import { Image } from "expo-image";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useState } from "react";
import { Action, Footer } from "../explore/flow";
import { s } from "@/styles/explore";
import { v } from "@/styles/verify";
import { c } from "@/styles/create";
import { formatDay } from "./model";

type Props = {
  value: string;
  today: string;
  close: () => void;
  select: (day: string) => void;
};
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export function DatePicker({ value, today, close, select }: Props) {
  const [chosen, setChosen] = useState(value >= today ? value : "");
  const [month, setMonth] = useState(
    () => new Date((chosen || today).slice(0, 7) + "-01T00:00:00Z"),
  );
  const year = month.getUTCFullYear(),
    m = month.getUTCMonth();
  const prefix = month.toISOString().slice(0, 7);
  const canGoBack = prefix > today.slice(0, 7);
  const offset = (month.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, m + 1, 0)).getUTCDate();
  const move = (by: number) => {
    setMonth(new Date(Date.UTC(year, m + by, 1)));
    setChosen("");
  };
  return (
    <Modal transparent animationType="fade" onRequestClose={close}>
      <View style={c.popover}>
        <Pressable
          accessibilityLabel="Dismiss calendar"
          onPress={close}
          style={{ position: "absolute", inset: 0 }}
        />
        <View style={c.sheet}>
          <ScrollView
            contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12 }}
          >
            <View
              style={{
                width: 40,
                height: 4,
                borderRadius: 4,
                backgroundColor: "#ddd",
                alignSelf: "center",
                marginBottom: 8,
              }}
            />
            <View
              style={[
                s.row,
                { justifyContent: "center", gap: 8, marginBottom: 2 },
              ]}
            >
              <Pressable
                accessibilityLabel="Previous month"
                accessibilityRole="button"
                style={[c.iconButton, !canGoBack && { opacity: 0.25 }]}
                disabled={!canGoBack}
                onPress={() => move(-1)}
              >
                <Image
                  source={require("@/assets/images/create/previous.svg")}
                  style={c.icon}
                />
              </Pressable>
              <Text style={[v.title, { fontSize: 20 }]}>
                {month.toLocaleDateString("en-US", {
                  timeZone: "UTC",
                  month: "long",
                  year: "numeric",
                })}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Next month"
                style={c.iconButton}
                onPress={() => move(1)}
              >
                <Image
                  source={require("@/assets/images/create/next.svg")}
                  style={c.icon}
                />
              </Pressable>
            </View>
            <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
              {weekdays.map((label) => (
                <Text
                  key={label}
                  style={[
                    v.note,
                    {
                      width: "14.2857%",
                      textAlign: "center",
                      fontSize: 13,
                      lineHeight: 26,
                    },
                  ]}
                >
                  {label}
                </Text>
              ))}
              {Array.from({ length: offset + days }, (_, i) => {
                const n = i - offset + 1;
                const key = prefix + "-" + String(n).padStart(2, "0");
                const selected = key === chosen;
                return (
                  <View key={key} style={{ width: "14.2857%", height: 44 }}>
                    {n > 0 && (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={key}
                        accessibilityState={{ selected, disabled: key < today }}
                        disabled={key < today}
                        onPress={() => setChosen(key)}
                        style={{
                          flex: 1,
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <View
                          style={[
                            {
                              height: 38,
                              width: "100%",
                              maxWidth: 38,
                              borderRadius: 24,
                              alignItems: "center",
                              justifyContent: "center",
                            },
                            selected && c.selected,
                          ]}
                        >
                          <Text
                            style={[
                              s.body,
                              key < today && { color: "#bdbab4" },
                              selected && {
                                color: "white",
                                fontFamily: "InterMedium",
                              },
                            ]}
                          >
                            {n}
                          </Text>
                        </View>
                      </Pressable>
                    )}
                  </View>
                );
              })}
            </View>
            <Text style={[v.note, { fontSize: 13, marginTop: 4 }]}>
              Based on local time at the quest spot
            </Text>
          </ScrollView>
          <Footer>
            <Action
              title={chosen ? "Select " + formatDay(chosen) : "Select date"}
              disabled={!chosen || chosen < today}
              press={() => select(chosen)}
            />
          </Footer>
        </View>
      </View>
    </Modal>
  );
}
