import { tabClearance } from "@/styles/tab-bar";
import { router } from "expo-router";
import type { Listing } from "@/components/create/model";
import { Image } from "expo-image";
import { useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  View,
  Text,
  TextInput,
  Keyboard,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Card, Dialog, LikeStatus, Rail } from "@/components/explore/cards";
import { CatalogStatus } from "@/components/explore/catalog";
import { useQuests } from "@/components/explore/quests";
import { s, orange } from "@/styles/explore";

const defaults = { type: "All", area: "All", level: "All", saved: false };
const regions = ["NSW", "VIC", "QLD", "WA", "SA", "TAS", "NT", "ACT"];
function findQuests(
  listings: Listing[],
  query: string,
  filters: typeof defaults,
  likes: string[],
) {
  const words = query
    .normalize("NFKC")
    .toLowerCase()
    .split(/[\s#,]+/)
    .filter(Boolean);
  return listings.filter((q) => {
    if (
      (filters.type !== "All" && q.type !== filters.type) ||
      (filters.area !== "All" && q.region !== filters.area) ||
      (filters.level !== "All" && q.level !== filters.level) ||
      (filters.saved && !likes.includes(q.id))
    )
      return false;
    const terms = [
      q.title,
      q.area,
      "place" in q ? q.place.city : q.city,
      q.region,
      q.type,
      q.level,
      q.tags,
      q.description,
      q.proof,
      q.date,
      { Season: "시즌", Local: "현지인 로컬", Tourist: "관광객" }[q.type],
    ]
      .join(" ")
      .toLowerCase();
    return words.every((word) =>
      regions.includes(word.toUpperCase())
        ? word.toUpperCase() === q.region
        : terms.includes(word),
    );
  });
}
export default function QuestScreen() {
  const insets = useSafeAreaInsets();
  const { likes, likeStatus, listings, quests, catalog } = useQuests();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [filters, setFilters] = useState(defaults);
  const [draft, setDraft] = useState(defaults);
  const { type, area, level, saved } = draft;
  const resultList = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const applied = [
    filters.type,
    filters.area,
    filters.level,
    filters.saved ? "Liked only" : "All",
  ].filter((v) => v !== "All");
  const filtered = !!search.trim() || applied.length > 0;
  const matches = findQuests(listings, search, filters, likes);
  const preview = open ? findQuests(listings, search, draft, likes) : matches;
  function top() {
    resultList.current?.scrollTo({ y: 0, animated: false });
  }
  function reset() {
    setSearch("");
    setFilters(defaults);
    top();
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
            onChangeText={(value) => {
              setSearch(value);
              top();
            }}
            autoCapitalize="none"
            autoCorrect={false}
            onSubmitEditing={() => {
              top();
              Keyboard.dismiss();
            }}
            returnKeyType="search"
          />
          {search !== "" && (
            <Pressable
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => {
                setSearch("");
                top();
              }}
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
            backgroundColor: applied.length ? "#fff3df" : "transparent",
          }}
          onPress={() => {
            Keyboard.dismiss();
            setDraft(filters);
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
        ref={resultList}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: filtered ? 12 : 34,
          paddingBottom: tabClearance(insets.bottom) + 64,
        }}
      >
        <LikeStatus showLoading={filters.saved} />
        <CatalogStatus catalog={catalog} />
        {!filtered && quests.length > 0 ? (
          <View style={{ minHeight: 198, marginBottom: 32 }}>
            <Text style={[s.title, { marginHorizontal: 20, marginBottom: 14 }]}>
              Popular activities
            </Text>
            <Rail
              items={[...quests].sort((a, b) => b.likes - a.likes).slice(0, 3)}
            />
          </View>
        ) : filtered && (
          <View style={[s.between, { marginHorizontal: 20, marginBottom: 16 }]}>
            <Text style={s.title}>
              {matches.length} {matches.length === 1 ? "quest" : "quests"}
            </Text>
            <Pressable accessibilityRole="button" onPress={reset}>
              <Text style={s.body}>Reset</Text>
            </Pressable>
          </View>
        )}
        {applied.length > 0 && (
          <Text style={[s.muted, { marginHorizontal: 20, marginBottom: 14 }]}>
            {applied.join(" · ")}
          </Text>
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
          {!matches.length && (!filters.saved || likeStatus === "ready") && listings.length > 0 && (
            <View style={[s.empty, { width: "100%" }]}>
              <Text style={s.muted}>No matching quests</Text>
            </View>
          )}
        </View>
      </ScrollView>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="New quest"
        onPress={() => {
          Keyboard.dismiss();
          router.push("/create-quest");
        }}
        style={({ pressed }) => ({
          position: "absolute",
          bottom: tabClearance(insets.bottom),
          right: 32,
          height: 48,
          width: 48,
          borderRadius: 24,
          backgroundColor: "#fff",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0px 0px 10px rgba(255, 124, 10, 0.1)",
          opacity: pressed ? 0.8 : 1,
        })}
      >
        <View
          style={{
            width: 24,
            height: 2,
            borderRadius: 1,
            backgroundColor: orange,
          }}
        />
        <View
          style={{
            position: "absolute",
            width: 2,
            height: 24,
            borderRadius: 1,
            backgroundColor: orange,
          }}
        />
      </Pressable>
      {open && (
        <Dialog close={() => setOpen(false)}>
          <View style={s.between}>
            <Text style={s.title}>Filters</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel filters"
              onPress={() => setOpen(false)}
              hitSlop={10}
            >
              <Text style={s.title}>×</Text>
            </Pressable>
          </View>
          <Text style={s.muted}>Quest type</Text>
          {options(["All", "Season", "Local", "Tourist"], type, (value) =>
            setDraft({ ...draft, type: value }),
          )}
          <Text style={s.muted}>Area</Text>
          {options(["All", ...regions], area, (value) =>
            setDraft({ ...draft, area: value }),
          )}
          <Text style={s.muted}>Difficulty</Text>
          {options(["All", "Easy", "Moderate", "Challenge"], level, (value) =>
            setDraft({ ...draft, level: value }),
          )}
          <LikeStatus showLoading />
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: saved }}
            style={[s.chip, saved && s.selected]}
            onPress={() => setDraft({ ...draft, saved: !saved })}
          >
            <Text style={s.body}>{saved ? "✓ " : ""}Liked only</Text>
          </Pressable>
          <View style={s.row}>
            <Pressable
              accessibilityRole="button"
              style={[s.button, s.outline]}
              onPress={() => setDraft(defaults)}
            >
              <Text style={s.body}>Reset</Text>
            </Pressable>
            <Pressable
              style={[s.button, { flex: 1 }]}
              accessibilityRole="button"
              onPress={() => {
                setFilters(draft);
                setOpen(false);
                top();
              }}
            >
              <Text style={s.btnText}>Show {preview.length}</Text>
            </Pressable>
          </View>
        </Dialog>
      )}
    </View>
  );
}
