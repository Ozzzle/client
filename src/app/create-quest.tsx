import { Image } from "expo-image";
import { router, usePreventRemove } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Dialog } from "@/components/explore/cards";
import { Action, Footer, Header } from "@/components/explore/flow";
import { useQuests } from "@/components/explore/quests";
import { DatePicker } from "@/components/create/date-picker";
import { PlacePicker } from "@/components/create/place-picker";
import { Photos } from "@/components/create/photos";
import {
  buildQuest,
  categories,
  canPost,
  dayCount,
  formatDates,
  initialDraft,
  parseTags,
  radiusLabel,
  todayAt,
  type Draft,
  type Host,
} from "@/components/create/model";
import { createQuest, isPickedPhoto } from "@/lib/create-quest";
import { fetchMe } from "@/lib/api";
import { auth } from "@/lib/firebase";
import { c, hint } from "@/styles/create";
import { s } from "@/styles/explore";
import { v } from "@/styles/verify";

function Label({ name, info }: { name: string; info?: string }) {
  return (
    <View style={[s.between, c.label]}>
      <Text style={v.note}>{name}</Text>
      {!!info && <Text style={v.note}>{info}</Text>}
    </View>
  );
}
function Choices<T extends string>({
  values,
  value,
  choose,
}: {
  values: readonly T[];
  value?: T;
  choose: (x: T) => void;
}) {
  return (
    <View style={s.wrap}>
      {values.map((item) => (
        <Pressable
          key={item}
          accessibilityRole="button"
          accessibilityState={{ selected: item === value }}
          style={[c.chip, item === value && c.selected]}
          onPress={() => choose(item)}
        >
          <Text
            style={[
              v.note,
              {
                color: item === value ? "white" : "#55574f",
                fontFamily: item === value ? "InterMedium" : "InterRegular",
              },
            ]}
          >
            {item}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
function SelectField({
  text,
  placeholder,
  icon,
  open,
}: {
  text?: string;
  placeholder: string;
  icon: number;
  open: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={placeholder}
      style={[c.field, s.between, !!text && c.fill]}
      onPress={() => {
        Keyboard.dismiss();
        open();
      }}
    >
      <Text style={[s.body, { flex: 1, color: text ? "#55574f" : hint }]}>
        {text || placeholder}
      </Text>
      <Image source={icon} style={{ width: 20, height: 20 }} />
    </Pressable>
  );
}
const demoHost: Host = { name: "You", bio: "", type: "Tourist" };
function useHost() {
  const [host, setHost] = useState<Host & { uid?: string }>(demoHost);
  useEffect(() => {
    let current = true;
    const stop = auth.onAuthStateChanged((user) => {
      setHost(demoHost);
      if (!user) return;
      fetchMe()
        .then(({ user: profile }) => {
          if (current && auth.currentUser?.uid === user.uid && profile.type) {
            setHost({
              uid: user.uid,
              type: profile.type === "LOCAL" ? "Local" : "Tourist",
              name: profile.name || "You",
              bio: profile.bio || "",
            });
          }
        })
        .catch(() => {
          /* Registration stays available as a session preview offline. */
        });
    });
    return () => {
      current = false;
      stop();
    };
  }, []);
  return host;
}
export default function CreateQuest() {
  const { publish } = useQuests();
  const host = useHost();
  const { bottom } = useSafeAreaInsets();
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [picker, setPicker] = useState<"date" | "place" | null>(null);
  const [discard, setDiscard] = useState<(() => void) | null>(null);
  const [dateError, setDateError] = useState(false);
  const posting = useRef(false);
  const {
    title,
    description,
    photos,
    spots,
    dates,
    venue,
    category,
    tags,
    level,
  } = draft;
  const today = todayAt(venue?.place);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const valid = !busy && canPost(draft, today);
  // Upload storage is on hold until the server supports photo hosting.
  const previewReason = process.env.EXPO_PUBLIC_ENABLE_QUEST_UPLOADS !== "true"
    ? "Photo uploads are on hold. Preview only, visible on this device."
    : !host.uid
    ? "Sign in with a completed profile to publish."
    : venue && !venue.place.point
      ? "This place is preview only. Choose a mapped place to publish."
      : photos.some(photo => !isPickedPhoto(photo))
        ? "Replace demo photos with your own to publish."
        : "";
  const dirty = !!(
    title ||
    description ||
    photos.length ||
    dates ||
    venue ||
    category ||
    tags ||
    spots !== 1 ||
    level !== initialDraft.level
  );
  function update(patch: Partial<Draft>) {
    setError("");
    setDraft((old) => ({ ...old, ...patch }));
  }
  const allowExit = usePreventRemove(dirty, ({ repeat }) =>
    posting.current ? undefined : setDiscard(() => repeat),
  );
  async function post(live: boolean) {
    if (posting.current) return;
    let quest = buildQuest(draft, host);
    if (!quest) {
      if (dates && dates.start < todayAt(venue?.place)) setDateError(true);
      return;
    }
    if (live && (!host.uid || previewReason)) return;
    posting.current = true;
    if (live && host.uid) {
      setBusy(true);
      setError("");
      try {
        quest = await createQuest(quest, draft, host.uid);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Posting failed. Try again.");
        posting.current = false;
        setBusy(false);
        return;
      }
      if (auth.currentUser?.uid !== host.uid) {
        allowExit();
        router.replace("/quest");
        return;
      }
    }
    setDraft(initialDraft);
    allowExit();
    publish(quest);
    router.replace({ pathname: "/activity", params: { id: quest.id } });
  }
  function field(
    key: "title" | "description" | "tags",
    placeholder: string,
    max?: number,
  ) {
    const multiline = key === "description";
    return (
      <TextInput
        accessibilityLabel={
          { title: "Title", description: "Description", tags: "Tags" }[key]
        }
        value={draft[key]}
        onChangeText={(text) => update({ [key]: text })}
        placeholder={placeholder}
        placeholderTextColor={hint}
        maxLength={max}
        multiline={multiline}
        style={[
          c.field,
          c.input,
          !!draft[key].trim() && c.fill,
          multiline && {
            height: 96,
            textAlignVertical: "top",
            paddingVertical: 14,
            lineHeight: 24,
          },
        ]}
      />
    );
  }
  return (
    <KeyboardAvoidingView
      style={v.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Header
        creation
        title="New quest"
        back={() =>
          router.canGoBack() ? router.back() : router.replace("/quest")
        }
      />
      <ScrollView
        pointerEvents={busy ? "none" : "auto"}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: 24,
        }}
      >
        <Photos items={photos} change={(items) => update({ photos: items })} />
        <Label name="Title" info={title.length + "/40"} />
        {field("title", "What will you do together?", 40)}
        {!!title && title.trim().length < 2 && (
          <Text style={[v.note, c.error]}>Enter at least 2 characters.</Text>
        )}
        <Label name="Description" info={description.length + "/1000"} />
        {field(
          "description",
          "At least 10 characters. You can set the meeting time in chat.",
          1000,
        )}
        {!!description && description.trim().length < 10 && (
          <Text style={[v.note, c.error]}>Enter at least 10 characters.</Text>
        )}
        <Label name="Spots, not counting you" />
        <View style={[s.row, { gap: 16 }]}>
          <View
            style={[
              s.between,
              c.field,
              { width: "47%", maxWidth: 170, paddingHorizontal: 0 },
            ]}
          >
            <Pressable
              style={c.iconButton}
              accessibilityRole="button"
              accessibilityLabel="Remove spot"
              disabled={spots <= 1}
              onPress={() => update({ spots: spots - 1 })}
            >
              <Image
                source={require("@/assets/images/create/minus.svg")}
                style={c.icon}
              />
            </Pressable>
            <Text style={v.label}>{spots}</Text>
            <Pressable
              style={[c.iconButton, spots === 10 && { opacity: 0.35 }]}
              accessibilityRole="button"
              accessibilityLabel="Add spot"
              disabled={spots >= 10}
              onPress={() => update({ spots: spots + 1 })}
            >
              <Image
                source={require("@/assets/images/create/plus.svg")}
                style={c.icon}
              />
            </Pressable>
          </View>
          <Text style={[s.muted, { flex: 1 }]}>
            {spots + 1} people in total
          </Text>
        </View>
        <Label
          name="Date"
          info={
            dates
              ? dates.start === dates.end
                ? "1 day"
                : dayCount(dates) + " days"
              : undefined
          }
        />
        <SelectField
          text={dates && formatDates(dates)}
          placeholder="Pick a date or range"
          icon={require("@/assets/images/create/calendar.svg")}
          open={() => setPicker("date")}
        />
        {(dateError || (dates && dates.start < today)) && (
          <Text style={[v.note, c.error]}>
            The start date has passed at the quest spot. Choose a new date.
          </Text>
        )}
        <Label
          name="Place"
          info={venue && "Radius " + radiusLabel(venue.radius)}
        />
        <SelectField
          text={venue && venue.place.name + ", " + venue.place.region}
          placeholder="Search for a place"
          icon={require("@/assets/images/create/pin.svg")}
          open={() => setPicker("place")}
        />
        <Label name="Category" />
        <Choices
          values={categories}
          value={category}
          choose={(item) => update({ category: item })}
        />
        <Label
          name="Tags (optional)"
          info={tags ? parseTags(tags).length + "/4" : undefined}
        />
        {field("tags", "#tag", 120)}
        {parseTags(tags).length > 4 && (
          <Text style={[v.note, c.error]}>
            Add up to 4 tags alongside your category.
          </Text>
        )}
        <Label name="Difficulty" />
        <Choices
          values={["Easy", "Moderate", "Challenge"] as const}
          value={level}
          choose={(item) => update({ level: item })}
        />
        <Text style={[v.note, { marginTop: 18, fontSize: 13 }]}>
          {previewReason || "Publishing makes this quest and its photos public. Preview stays on this device."}
        </Text>
      </ScrollView>
      <View
        style={{
          boxShadow: "0 -4px 10px rgba(255, 124, 10,0.07)",
          paddingBottom: Math.max(0, 10 - bottom),
        }}
      >
        <Footer>
          {!!error && <Text accessibilityRole="alert" style={c.error}>{error}</Text>}
          {!previewReason && !busy && (
            <Pressable accessibilityRole="button" disabled={!valid} onPress={() => post(false)}>
              <Text style={[v.note, { textAlign: "center", paddingVertical: 6 }]}>Preview only</Text>
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !valid }}
            disabled={!valid}
            onPress={() => post(!previewReason)}
            style={({ pressed }) => [
              v.button,
              !valid && { backgroundColor: "#f1efeb" },
              pressed && { opacity: 0.8 },
            ]}
          >
            <Text
              style={[s.btnText, !valid && { fontSize: 16, color: "#8f8a82" }]}
            >
              {busy ? "Publishing…" : previewReason ? "Preview only" : "Publish publicly"}
            </Text>
          </Pressable>
        </Footer>
      </View>
      {picker === "date" && (
        <DatePicker
          today={today}
          value={dates}
          close={() => setPicker(null)}
          select={(value) => {
            update({ dates: value });
            setDateError(false);
            setPicker(null);
          }}
        />
      )}
      {picker === "place" && (
        <PlacePicker
          value={venue}
          close={() => setPicker(null)}
          select={(next) => {
            const expired = !!dates && dates.start < todayAt(next.place);
            setDateError(expired);
            update({ venue: next, dates: expired ? undefined : dates });
            setPicker(null);
          }}
        />
      )}
      {discard && (
        <Dialog close={() => setDiscard(null)}>
          <Text style={s.title}>Discard this quest?</Text>
          <Text style={s.muted}>Your photos and changes will be lost.</Text>
          <Action title="Keep editing" press={() => setDiscard(null)} />
          <Action
            title="Discard"
            secondary
            press={() => {
              setDraft(initialDraft);
              setDiscard(null);
              discard();
            }}
          />
        </Dialog>
      )}
    </KeyboardAvoidingView>
  );
}
