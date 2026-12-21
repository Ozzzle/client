import { Image } from "expo-image";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useState } from "react";
import { Action, Footer } from "../explore/flow";
import { orange, s } from "@/styles/explore";
import { v } from "@/styles/verify";
import { c } from "@/styles/create";
import {
  chooseDay,
  dayCount,
  formatDates,
  formatDay,
  validDates,
  type QuestDates,
} from "./model";

type Props = {
  value?: QuestDates;
  today: string;
  close: () => void;
  select: (dates: QuestDates) => void;
};
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export function DatePicker({ value, today, close, select }: Props) {
  const [chosen, setChosen] = useState<QuestDates | undefined>(() =>
    validDates(value, today) ? value : undefined,
  );
  const isRange = chosen && chosen.start !== chosen.end;
  const currentMonth = today.slice(0, 7);
  const [month, setMonth] = useState(
    () => new Date((chosen?.start ?? today).slice(0, 7) + "-01T00:00:00Z"),
  );
  const year = month.getUTCFullYear(),
    m = month.getUTCMonth();
  const prefix = month.toISOString().slice(0, 7);
  const canGoBack = prefix > currentMonth;
  const offset = (month.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, m + 1, 0)).getUTCDate();
  const move = (by: number) => {
    setMonth(new Date(Date.UTC(year, m + by, 1)));
  };
  function pickToday() {
    setMonth(new Date(currentMonth + "-01T00:00:00Z"));
    setChosen(chooseDay(today));
  }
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
            <View style={s.between}>
              <Text style={v.title}>Choose dates</Text>
              <Pressable
                accessibilityRole="button"
                hitSlop={4}
                onPress={pickToday}
                style={[
                  c.chip,
                  { borderColor: "#f8deba", backgroundColor: "#fff5e7" },
                ]}
              >
                <Text
                  style={[
                    v.note,
                    { fontFamily: "InterMedium", color: "#9c5000" },
                  ]}
                >
                  Today
                </Text>
              </Pressable>
            </View>
            <Text
              style={[v.note, { fontSize: 13, marginTop: 4, marginBottom: 6 }]}
              accessibilityLiveRegion="polite"
            >
              {!chosen
                ? "Tap one day or two dates for a range."
                : isRange
                  ? "Tap a date to start a new selection."
                  : "Tap another date to extend your quest."}
            </Text>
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
                const selected =
                  !!chosen && key >= chosen.start && key <= chosen.end;
                const endpoint = key === chosen?.start || key === chosen?.end;
                return (
                  <View key={key} style={{ width: "14.2857%", height: 44 }}>
                    {n > 0 && (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={key}
                        accessibilityState={{ selected, disabled: key < today }}
                        aria-pressed={selected}
                        disabled={key < today}
                        onPress={() =>
                          setChosen((previous) => chooseDay(key, previous))
                        }
                        style={{
                          flex: 1,
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {selected && isRange && (
                          <View
                            pointerEvents="none"
                            style={[
                              c.dateBand,
                              key === chosen.start && { left: "50%" },
                              key === chosen.end && { right: "50%" },
                            ]}
                          />
                        )}
                        <View
                          style={[
                            c.dateCircle,
                            key === today &&
                              !selected && {
                                borderColor: orange,
                                borderWidth: 1,
                              },
                            endpoint && c.selected,
                          ]}
                        >
                          <Text
                            style={[
                              s.body,
                              key < today && { color: "#bdbab4" },
                              selected && {
                                color: "#914b00",
                                fontFamily: "InterMedium",
                              },
                              endpoint && {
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
          </ScrollView>
          <Footer>
            <View style={[s.between, { minHeight: 36, gap: 8 }]}>
              <View style={{ flex: 1 }}>
                {chosen && (
                  <Text
                    accessibilityLiveRegion="polite"
                    style={[v.label, { fontSize: 15 }]}
                  >
                    {formatDates(chosen, true)}
                  </Text>
                )}
                <Text style={[v.note, { fontSize: 12 }]}>
                  Based on local time at the quest spot
                </Text>
              </View>
              {chosen && (
                <Pressable
                  accessibilityRole="button"
                  hitSlop={6}
                  onPress={() => setChosen(undefined)}
                  style={c.iconButton}
                >
                  <Text
                    style={[
                      v.note,
                      { color: "#55574f", textDecorationLine: "underline" },
                    ]}
                  >
                    Clear
                  </Text>
                </Pressable>
              )}
            </View>
            <Action
              title={
                !chosen
                  ? "Select date"
                  : isRange
                    ? "Select " + dayCount(chosen) + " days"
                    : "Select " + formatDay(chosen.start)
              }
              disabled={!validDates(chosen, today)}
              press={() => {
                if (validDates(chosen, today)) select(chosen);
              }}
            />
          </Footer>
        </View>
      </View>
    </Modal>
  );
}
