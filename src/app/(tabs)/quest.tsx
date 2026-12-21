import { Image } from "expo-image";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  View,
  Text,
  TextInput,
  Keyboard,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Card, Dialog, Rail } from "@/components/explore/cards";
import { quests, useQuests } from "@/components/explore/quests";
import { s } from "@/styles/explore";

export default function QuestScreen() {
  const insets = useSafeAreaInsets();
  const { likes } = useQuests();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [type, setType] = useState("All");
  const [area, setArea] = useState("All");
  const [level, setLevel] = useState("All");
  const [saved, setSaved] = useState(false);
  const words = search.toLowerCase().replaceAll("#", "").trim().split(/\s+/);
  const filtered = Boolean(
    words[0] || type !== "All" || area !== "All" || level !== "All" || saved,
  );
  const matches = quests.filter(
    (q) =>
      (type === "All" || q.type === type) &&
      (area === "All" || q.region === area) &&
      (level === "All" || q.level === level) &&
      (!saved || likes.includes(q.id)) &&
      words.every((word) =>
        [q.title, q.area, q.region, q.level, q.type, q.tags, q.description]
          .join(" ")
          .toLowerCase()
          .includes(word),
      ),
  );
  function reset() {
    setType("All");
    setArea("All");
    setLevel("All");
    setSaved(false);
    setSearch("");
  }
  function options(
    values: string[],
    selected: string,
    choose: (value: string) => void,
  ) {
    return (
      <View style={s.wrap}>
        {values.map((value) => (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityState={{ selected: selected === value }}
            style={[s.chip, selected === value && s.selected]}
            onPress={() => choose(value)}
          >
            <Text style={s.body}>{value}</Text>
          </Pressable>
        ))}
      </View>
    );
  }
  return (
    <View style={[s.screen, { paddingTop: insets.top + 14 }]}>
      <View style={[s.row, { marginHorizontal: 20, gap: 8, marginBottom: 12 }]}>
        <View
          style={[
            s.row,
            {
              height: 52,
              borderRadius: 26,
              paddingHorizontal: 16,
              gap: 12,
              flex: 1,
              backgroundColor: "#f8f8f8",
            },
          ]}
        >
          <Image
            source={require("@/assets/images/explore/search.svg")}
            style={{ width: 24, height: 24 }}
          />
          <TextInput
            style={[s.body, { flex: 1, fontSize: 18, minWidth: 0 }]}
            placeholder="Search quests"
            accessibilityLabel="Search quests"
            placeholderTextColor="#787878"
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />
          {search !== "" && (
            <Pressable
              hitSlop={8}
              accessibilityLabel="Clear search"
              onPress={() => setSearch("")}
            >
              <Text style={s.title}>×</Text>
            </Pressable>
          )}
        </View>
        <Pressable
          accessibilityLabel="Filters"
          accessibilityRole="button"
          style={{
            width: 52,
            height: 52,
            justifyContent: "center",
            alignItems: "center",
            borderRadius: 26,
            backgroundColor: filtered ? "#fff3df" : "transparent",
          }}
          onPress={() => {
            Keyboard.dismiss();
            setOpen(true);
          }}
        >
          <Image
            source={require("@/assets/images/explore/filter.svg")}
            style={{ width: 21.19, height: 14.71 }}
          />
        </Pressable>
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: filtered ? 12 : 34,
          paddingBottom: 32,
        }}
      >
        {!filtered ? (
          <View style={{ minHeight: 198, marginBottom: 32 }}>
            <Text style={[s.title, { marginHorizontal: 20, marginBottom: 14 }]}>
              Summer Christmas
            </Text>
            <Rail items={quests.slice(0, 3)} />
          </View>
        ) : (
          <View style={[s.between, { marginHorizontal: 20, marginBottom: 16 }]}>
            <Text style={s.title}>
              {matches.length} {matches.length === 1 ? "quest" : "quests"}
            </Text>
            <Pressable onPress={reset}>
              <Text style={s.body}>Reset</Text>
            </Pressable>
          </View>
        )}
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            rowGap: 18,
            justifyContent: "space-between",
            paddingHorizontal: 23,
          }}
        >
          {matches.map((q) => (
            <Card key={q.id} item={q} grid />
          ))}
          {!matches.length && (
            <View style={[s.empty, { width: "100%" }]}>
              <Text style={s.muted}>No matching quests</Text>
            </View>
          )}
        </View>
      </ScrollView>
      {open && (
        <Dialog close={() => setOpen(false)}>
          <Text style={s.title}>Filters</Text>
          <Text style={s.muted}>Quest type</Text>
          {options(["All", "Season", "Local", "Tourist"], type, setType)}
          <Text style={s.muted}>Area</Text>
          {options(
            ["All", "NSW", "VIC", "QLD", "WA", "SA", "TAS", "NT", "ACT"],
            area,
            setArea,
          )}
          <Text style={s.muted}>Difficulty</Text>
          {options(["All", "Easy", "Moderate", "Challenge"], level, setLevel)}
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: saved }}
            style={[s.chip, saved && s.selected]}
            onPress={() => setSaved(!saved)}
          >
            <Text style={s.body}>{saved ? "✓ " : ""}Liked only</Text>
          </Pressable>
          <View style={s.row}>
            <Pressable style={[s.button, s.outline]} onPress={reset}>
              <Text style={s.body}>Reset</Text>
            </Pressable>
            <Pressable
              style={[s.button, { flex: 1 }]}
              onPress={() => setOpen(false)}
            >
              <Text style={s.btnText}>Show {matches.length}</Text>
            </Pressable>
          </View>
        </Dialog>
      )}
    </View>
  );
}
