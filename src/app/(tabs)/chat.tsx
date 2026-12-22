import { LiveRooms } from "@/components/chat/live-room";
import { tabClearance } from "@/styles/tab-bar";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, Text, View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuests } from "@/components/explore/quests";
import { clock, shortDate, type Room } from "@/components/chat/rooms";
import { Avatar } from "@/components/chat/ui";
import { c } from "@/styles/chat";
import { s } from "@/styles/explore";
const last = (room: Room) => room.messages[room.messages.length - 1];
export default function ChatScreen() {
  const { top, bottom } = useSafeAreaInsets();
  const { requests, quests, chat, active, startDemo } = useQuests();
  const rooms = Object.values(chat.rooms).sort(
    (a, b) => last(b).time - last(a).time,
  );
  const pending = quests.filter(
    (q) => q.type !== "Season" && active.includes(q.id) && !chat.rooms[q.id],
  );
  const sample = pending[0] ?? quests.find((q) => q.slug === "hosier");
  return (
    <ScrollView
      style={s.screen}
      contentContainerStyle={{
        paddingTop: top + 8,
        flexGrow: 1,
        paddingBottom: tabClearance(bottom) + 12,
      }}
    >
      <Text style={c.title}>Chat</Text>
      {requests.uid ? <LiveRooms key={requests.uid} uid={requests.uid} /> : requests.uid === null && <>
      {rooms.map((room) => {
        const m = last(room);
        return (
          <Pressable
            key={room.quest.id}
            accessibilityRole="button"
            style={c.row}
            onPress={() =>
              router.push({ pathname: "/room", params: { id: room.quest.id } })
            }
          >
            <View style={{ width: 60, height: 58 }}>
              {["Sadie", "David", "You"].map((name, i) => (
                <View
                  key={name}
                  style={{
                    position: "absolute",
                    left: i * 10,
                    top: i * 10,
                    borderRadius: 20,
                    borderWidth: 2,
                    borderColor: "white",
                  }}
                >
                  <Avatar name={name} />
                </View>
              ))}
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text numberOfLines={1} style={[c.label, { fontSize: 16 }]}>
                {room.quest.title}
              </Text>
              <Text numberOfLines={1} style={c.small}>
                {m.by}: {m.body}
              </Text>
            </View>
            <View style={{ alignItems: "flex-end", gap: 4 }}>
              <Text style={c.small}>
                {new Date(m.time).toDateString() === new Date().toDateString()
                  ? clock(m.time)
                  : shortDate(m.time)}
              </Text>
              {room.unread > 0 && <Text style={c.unread}>{room.unread}</Text>}
            </View>
          </Pressable>
        );
      })}
      {!rooms.length ? (
        <View style={c.empty}>
          <View style={c.halo}>
            <Image
              source={require("@/assets/images/chat/empty.svg")}
              style={{ width: 34, height: 34 }}
            />
          </View>
          <Text style={[s.title, { fontFamily: "PoppinsSemiBold" }]}>
            No chats yet
          </Text>
          <Text style={[s.muted, { textAlign: "center", marginTop: 8 }]}>
            A group chat opens here once a request is accepted.
          </Text>
          <Pressable
            accessibilityRole="button"
            style={c.find}
            onPress={() => router.push("/quest")}
          >
            <Text style={[s.title, { color: "white", fontSize: 18 }]}>
              Find a quest
            </Text>
          </Pressable>
          {sample && (
            <Pressable
              accessibilityRole="button"
              style={{ padding: 16 }}
              onPress={() => {
                startDemo(sample);
                router.push({ pathname: "/room", params: { id: sample.id } });
              }}
            >
              <Text
                style={[c.label, { color: "#975604", textAlign: "center" }]}
              >
                {pending.length
                  ? "Demo acceptance · " + sample.title
                  : "Try a demo chat"}
              </Text>
            </Pressable>
          )}
        </View>
      ) : (
        <Text style={[c.small, { textAlign: "center", marginTop: 18 }]}>
          Demo chats · Only visible in this session
        </Text>
      )}
      </>}
    </ScrollView>
  );
}
