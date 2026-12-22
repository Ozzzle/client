import { LiveRoom } from "@/components/chat/live-room";
import { Image } from "expo-image";
import { router, useLocalSearchParams, useFocusEffect } from "expo-router";
import { Fragment, useState, useRef, useCallback, useEffect } from "react";
import {
  View,
  ScrollView,
  Text,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Dialog } from "@/components/explore/cards";
import { useQuests } from "@/components/explore/quests";
import { Avatar, Pill, NoticeCard } from "@/components/chat/ui";
import {
  clock,
  shortDate,
  phase,
  places,
  type Room,
} from "@/components/chat/rooms";
import { c } from "@/styles/chat";
import { s } from "@/styles/explore";

export default function RoomScreen() {
  const { id, live } = useLocalSearchParams<{ id: string; live?: string }>();
  const { chat, requests } = useQuests();
  if (live === "1" && requests.uid && /^[1-9]\d*$/.test(id))
    return <LiveRoom key={requests.uid + ":" + id} id={id} uid={requests.uid} />;
  const room = live === "1" ? undefined : chat.rooms[id];
  if (!room?.quest)
    return (
      <View style={[s.screen, c.empty]}>
        <Text style={[s.title, { marginBottom: 16 }]}>Chat unavailable</Text>
        <Pill label="Back to chats" press={() => router.dismissTo("/chat")} />
      </View>
    );
  return <Conversation key={id} room={room} />;
}

function Conversation({ room }: { room: Room }) {
  const q = room.quest;
  const { chat, entries, setMonth } = useQuests();
  const { top, bottom } = useSafeAreaInsets();
  const [panel, setPanel] = useState<"members" | "help" | "place" | null>(null);
  const [tips, setTips] = useState(false);
  const [draft, setDraft] = useState("");
  const [now, setNow] = useState(Date.now);
  const [jump, setJump] = useState(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const atEnd = useRef(true);
  const { read } = chat;
  useFocusEffect(
    useCallback(() => {
      if (room.unread) read(q.id);
    }, [q.id, read, room.unread]),
  );
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const entry = entries.find((e) => e.quest.id === q.id);
  // Anchor the private notice to its event so it doesn't follow every new message.
  const nextMessage = entry
    ? room.messages.findIndex((m) => m.time > entry.time)
    : -1;
  const cardIndex = !entry
    ? 0
    : nextMessage === -1
      ? room.messages.length - 1
      : Math.max(0, nextMessage - 1);
  const state = entry ? "verified" : phase(room, now);
  const canVerify = state === "today" || state === "after";
  const place = (q.area || places[q.slug ?? q.id]) + ", " + q.region;
  const expiry = shortDate(room.until - 1);
  const detail = () => {
    setPanel(null);
    router.push({ pathname: "/activity", params: { id: q.id, fromChat: "1" } });
  };
  const verify = () => {
    const t = Date.now();
    setNow(t);
    if (!entry && t >= room.day && t < room.until)
      router.push({ pathname: "/verify", params: { id: q.id } });
  };
  const map = () => {
    if (entry) setMonth(new Date(entry.time).getMonth());
    router.dismissTo("/home");
  };
  const record = () =>
    router.push({ pathname: "/record", params: { id: q.id } });
  const browse = () => router.dismissTo("/quest");
  const ready = !!draft.trim() && draft.length <= 1000;
  function send() {
    if (!ready) return;
    atEnd.current = true;
    setJump(false);
    chat.send(q.id, draft);
    setDraft("");
  }
  const close = () => setPanel(null);
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={[s.screen, { paddingTop: top }]}
    >
      <View style={c.bar}>
        <Pressable
          accessibilityLabel="Back to chats"
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => router.dismissTo("/chat")}
        >
          <Image
            source={require("@/assets/images/chat/back.svg")}
            style={{ width: 22, height: 22 }}
          />
        </Pressable>
        <Text
          style={[s.title, { flex: 1, fontFamily: "PoppinsSemiBold" }]}
          numberOfLines={1}
        >
          {q.title}
        </Text>
        <Pressable
          accessibilityLabel="Participants"
          accessibilityRole="button"
          hitSlop={8}
          style={s.row}
          onPress={() => setPanel("members")}
        >
          <Image
            source={require("@/assets/images/chat/people.svg")}
            style={{ width: 20, height: 20 }}
          />
          <Text style={s.muted}>3</Text>
        </Pressable>
      </View>
      <View style={{ marginHorizontal: 16, gap: 8 }}>
        <View style={c.pin}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Quest details"
            onPress={detail}
            style={[s.row, { flex: 1, gap: 10 }]}
          >
            <Image
              source={q.photo}
              style={{ width: 48, height: 48, borderRadius: 12 }}
            />
            <View style={{ flex: 1 }}>
              <Text style={c.label}>
                {new Date(room.day).toLocaleDateString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
              </Text>
              <Text style={c.small} numberOfLines={2}>
                {place}
              </Text>
            </View>
          </Pressable>
          {canVerify ? (
            <Pill primary label="Verify" press={verify} />
          ) : (
            <Text style={c.small}>
              {entry
                ? "Verified"
                : state === "before"
                  ? "From " + shortDate(room.day)
                  : "Ended"}
            </Text>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: tips }}
          style={c.guide}
          onPress={() => setTips(!tips)}
        >
          <View style={[s.row, { gap: 8 }]}>
            <Image
              source={require("@/assets/images/chat/shield.svg")}
              style={{ width: 18, height: 18 }}
            />
            <Text style={[c.label, { flex: 1 }]}>
              Safety tips for meeting up
            </Text>
            <Image
              source={require("@/assets/images/chat/down.svg")}
              style={{
                width: 18,
                height: 18,
                transform: [{ rotate: tips ? "180deg" : "0deg" }],
              }}
            />
          </View>
          {tips && (
            <Text style={c.small}>
              • Meet in a busy public place.{"\n"}• Keep your address and
              contact details private.{"\n"}• Stop chatting if anyone asks for
              money.
            </Text>
          )}
        </Pressable>
      </View>
      <ScrollView
        ref={scroll}
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, gap: 14 }}
        scrollEventThrottle={64}
        onScroll={({ nativeEvent: e }) => {
          atEnd.current =
            e.contentOffset.y + e.layoutMeasurement.height >=
            e.contentSize.height - 36;
          if (atEnd.current) setJump(false);
        }}
        onContentSizeChange={() => {
          if (atEnd.current) scroll.current?.scrollToEnd({ animated: false });
          else setJump(true);
        }}
      >
        <NoticeCard
          title="Your quest together has started!"
          body="Pick a time and a place to meet."
        >
          <Text style={c.small}>Sadie, David, You · 3 of 4 spots</Text>
          <Pill label="See quest" press={detail} />
        </NoticeCard>
        {room.messages.map((m, index) => {
          const mine = m.by === "You";
          return (
            <Fragment key={m.id}>
              <View
                style={{
                  flexDirection: mine ? "row-reverse" : "row",
                  gap: 7,
                  alignItems: "flex-start",
                }}
              >
                {!mine && <Avatar name={m.by} />}
                <View style={{ maxWidth: "72%", gap: 3 }}>
                  {!mine && <Text style={c.small}>{m.by}</Text>}
                  <View style={[c.bubble, mine && c.primary]}>
                    <Text style={[c.body, mine && { color: "white" }]}>
                      {m.body}
                    </Text>
                  </View>
                </View>
                <Text
                  style={[c.small, { alignSelf: "flex-end", fontSize: 12 }]}
                >
                  {clock(m.time)}
                </Text>
              </View>
              {index === cardIndex &&
                (entry ? (
                  <NoticeCard
                    title={
                      entries.some(
                        (e) =>
                          e !== entry &&
                          e.quest.region === q.region &&
                          e.time < entry.time &&
                          new Date(e.time).getMonth() ===
                            new Date(entry.time).getMonth(),
                      )
                        ? "Activity recorded!"
                        : "You earned a puzzle piece!"
                    }
                    body="Only you can see this card."
                  >
                    <View style={[s.row, { justifyContent: "center", gap: 8 }]}>
                      <Pill label="My record" press={record} />
                      <Pill primary label="My map" press={map} />
                    </View>
                  </NoticeCard>
                ) : (
                  canVerify && (
                    <NoticeCard
                      title={
                        state === "today"
                          ? "Today is the day!"
                          : "Save your activity"
                      }
                      body={
                        "Take one photo at the spot. Verify by " + expiry + "."
                      }
                    >
                      <Pill primary label="Verify" press={verify} />
                    </NoticeCard>
                  )
                ))}
            </Fragment>
          );
        })}
      </ScrollView>
      {jump && (
        <Pill
          label="New messages ↓"
          press={() => {
            atEnd.current = true;
            setJump(false);
            scroll.current?.scrollToEnd();
          }}
        />
      )}
      <View style={[c.composer, { paddingBottom: bottom + 12 }]}>
        <ScrollView
          horizontal
          keyboardShouldPersistTaps="handled"
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0 }}
          contentContainerStyle={{ gap: 8 }}
        >
          {entry ? (
            <>
              <Pill label="My map" press={map} />
              <Pill label="My record" press={record} />
            </>
          ) : state === "ended" ? (
            <Pill label="Browse quests" press={browse} />
          ) : (
            <>
              {state !== "after" && (
                <Pill label="See place" press={() => setPanel("place")} />
              )}
              {canVerify ? (
                <>
                  <Pill label="Verify" press={verify} />
                  <Pill label="How to verify" press={() => setPanel("help")} />
                </>
              ) : (
                <>
                  <Pill
                    label="Participants"
                    press={() => setPanel("members")}
                  />
                  <Pill label="Safety tips" press={() => setTips(true)} />
                </>
              )}
            </>
          )}
        </ScrollView>
        <View style={[s.row, { gap: 8 }]}>
          <TextInput
            accessibilityLabel="Message"
            placeholder="Type a message"
            placeholderTextColor="#858585"
            style={c.input}
            maxLength={1000}
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={send}
            returnKeyType="send"
            submitBehavior="submit"
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send"
            disabled={!ready}
            onPress={send}
            style={[c.send, !ready && { opacity: 0.6 }]}
          >
            <Image
              source={require("@/assets/images/chat/send.svg")}
              style={{ width: 20, height: 20 }}
            />
          </Pressable>
        </View>
        <Text style={[c.small, { textAlign: "center", fontSize: 12 }]}>
          Demo · Simulated replies · Only visible to you
          {draft.length > 900 ? " · " + draft.length + "/1000" : ""}
        </Text>
      </View>
      {panel && (
        <Dialog close={close}>
          <Text style={s.title}>
            {panel === "members"
              ? "Participants · 3/4"
              : panel === "help"
                ? "How to verify"
                : "Meeting area"}
          </Text>
          {panel === "members" ? (
            ["Sadie", "David", "You"].map((name, i) => (
              <View key={name} style={[s.row, { gap: 12 }]}>
                <Avatar name={name} />
                <Text style={s.body}>
                  {name}
                  {i === 0 ? " · Host" : ""}
                </Text>
              </View>
            ))
          ) : panel === "help" ? (
            <>
              <Text style={s.body}>{q.proof}</Text>
              <Text style={s.muted}>
                One photo within 500 m by {expiry}. GPS is skipped in this demo.
                Your record stays private.
              </Text>
            </>
          ) : (
            <>
              <Image
                source={q.photo}
                style={{ height: 140, borderRadius: 12 }}
              />
              <Text style={s.body}>
                {place} · {q.area}
              </Text>
              <Pill label="See quest" press={detail} />
            </>
          )}
          <Pill primary label="Close" press={close} />
        </Dialog>
      )}
    </KeyboardAvoidingView>
  );
}
