import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { AppState, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { request, fetchMe } from "@/lib/api";
import { auth } from "@/lib/firebase";
import { Header } from "../explore/flow";
import { openRoom } from "../explore/requests";
import { Avatar, Pill } from "./ui";
import { clock } from "./rooms";
import { c } from "@/styles/chat";
import { s } from "@/styles/explore";

type Message = { id: number; senderId: number; sender: { name: string | null } | null; content: string; createdAt: string };
type Room = { questId: number; title: string; lastMessage: Message | null; unread: number };
type Thread = { title: string; members: { id: number }[]; messages: Message[] };

// Reading messages marks them as read. Only poll the focused, foreground screen.
function useFeed<T>(path: string, uid: string, interval: number) {
  const [data, setData] = useState<T>();
  const [failed, setFailed] = useState(false);
  const reader = useRef<(() => void) | null>(null);
  useFocusEffect(useCallback(() => {
    let current = true;
    let sequence = 0;
    async function read() {
      if (auth.currentUser?.uid !== uid ||
          (AppState.currentState && AppState.currentState !== "active")) return;
      const ticket = ++sequence;
      try {
        const result = await request<T>(path);
        if (!current || ticket !== sequence || auth.currentUser?.uid !== uid) return;
        setData(result);
        setFailed(false);
      } catch {
        if (current && ticket === sequence) {
          setFailed(true);
          setData(undefined);
        }
      }
    }
    reader.current = read;
    void read();
    const timer = setInterval(read, interval);
    return () => { current = false; reader.current = null; clearInterval(timer); };
  }, [path, uid, interval]));
  return { data, failed, reload: () => { void reader.current?.(); } };
}

export function LiveRooms({ uid }: { uid: string }) {
  const { data, failed, reload } = useFeed<Room[]>("/chats", uid, 15000);
  if (failed) return <Pill label="Retry chats" press={reload} />;
  if (!data) return <Text style={c.title}>Loading…</Text>;
  return (
    <>
      {data.map(room => (
        <Pressable key={room.questId} style={c.row} accessibilityRole="button"
          onPress={() => openRoom(String(room.questId))}>
          <Avatar name={room.title} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={s.body}>{room.title}</Text>
            <Text numberOfLines={1} style={c.small}>{room.lastMessage?.content || "Start the conversation"}</Text>
          </View>
          {room.unread > 0 && <Text style={c.unread}>{room.unread}</Text>}
        </Pressable>
      ))}
      {!data.length && (
        <View style={c.empty}>
          <Text style={s.title}>No chats yet</Text>
          <Text style={s.muted}>A chat opens when a request is accepted.</Text>
          <Pill label="Find a quest" press={() => router.push("/quest")} />
        </View>
      )}
    </>
  );
}

export function LiveRoom({ id, uid }: { id: string; uid: string }) {
  const path = "/chats/" + id + "/messages";
  const { data, failed, reload } = useFeed<Thread>(path, uid, 5000);
  const [me, setMe] = useState<number>();
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);
  const lock = useRef(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const follow = useRef(true);
  const { bottom } = useSafeAreaInsets();
  useFocusEffect(useCallback(() => {
    let current = true;
    fetchMe().then(result => { if (current) setMe(result.user.id); }).catch(() => {});
    return () => { current = false; };
  }, []));
  const ready = !!data && !failed && !!draft.trim() && !sending;
  async function send() {
    if (!ready || lock.current || auth.currentUser?.uid !== uid) return;
    lock.current = true;
    setSending(true);
    setError(false);
    try {
      await request<Message>(path, { method: "POST", body: JSON.stringify({ content: draft.trim() }) });
      follow.current = true;
      setDraft("");
      reload();
    } catch {
      setError(true);
    } finally {
      lock.current = false;
      setSending(false);
    }
  }
  return (
    <KeyboardAvoidingView style={s.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Header title="Group chat" back={() => router.canGoBack() ? router.back() : router.replace("/chat")} />
      {data && (
        <Pressable style={c.row} accessibilityRole="button"
          onPress={() => router.push({ pathname: "/activity", params: { id, fromChat: "1" } })}>
          <Text style={[s.body, { flex: 1 }]}>{data.title}</Text>
          <Text style={c.small}>{data.members.length} members ›</Text>
        </Pressable>
      )}
      <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 12 }}
        onContentSizeChange={() => { if (follow.current) scroll.current?.scrollToEnd({ animated: false }); }}
        onScroll={({ nativeEvent: e }) => {
          follow.current = e.contentSize.height - e.contentOffset.y - e.layoutMeasurement.height < 80;
        }}>
        {!data && !failed && <Text style={s.muted}>Loading…</Text>}
        {data?.messages.length === 0 && <Text style={s.muted}>Pick a time and a public place to meet.</Text>}
        {data?.messages.map(m => (
          <View key={m.id} style={{ alignSelf: me === m.senderId ? "flex-end" : "flex-start", maxWidth: "85%", gap: 4 }}>
            <Text style={c.small}>{me === m.senderId ? "You" : m.sender?.name || "Member"} · {clock(Date.parse(m.createdAt))}</Text>
            <View style={[c.bubble, me === m.senderId && { backgroundColor: "#ffefd9" }]}>
              <Text style={c.body}>{m.content}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
      {failed && <Pill label="Chat unavailable · Retry" press={reload} />}
      {error && <Text style={c.small}>Couldn’t confirm delivery. Check the chat before retrying.</Text>}
      <View style={[c.composer, s.row, { paddingBottom: bottom + 12 }]}>
        <TextInput style={c.input} value={draft} onChangeText={setDraft} editable={!sending}
          placeholder="Type a message" maxLength={1000} accessibilityLabel="Message" />
        <Pressable accessibilityRole="button" accessibilityLabel="Send" disabled={!ready} onPress={send}
          style={[c.pill, c.primary, !ready && { opacity: 0.5 }]}>
          <Text style={s.btnText}>Send</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
