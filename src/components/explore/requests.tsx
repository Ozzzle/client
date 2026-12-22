import { Image } from "expo-image";
import { request, type ServerUser } from "@/lib/api";
import { useState } from "react";
import { router } from "expo-router";
import { Pressable, Text, TextInput, View } from "react-native";
import { apply, answer, cancel, labels, type Answer, type Invitation } from "@/lib/requests";
import { todayAt, validDates } from "../create/model";
import { Dialog } from "./cards";
import { Action } from "./flow";
import { useQuests, type Quest } from "./quests";
import { c } from "@/styles/chat";
import { s } from "@/styles/explore";

export function RequestStatus() {
  const { requests: r } = useQuests();
  if (r.phase === "error")
    return <Action title="Reload requests" secondary press={r.refresh} />;
  if (r.busy || r.phase === "loading") return <Text style={s.muted}>Updating requests…</Text>;
  return r.notice?.key === "inbox" ? <Text accessibilityLiveRegion="polite" style={s.muted}>{r.notice.text}</Text> : null;
}

export function openInbox() {
  router.push({ pathname: "/my-quests", params: { view: "requests" } });
}

export function openRoom(id: string) {
  router.push({ pathname: "/room", params: { id, live: "1" } });
}

type Profile = Pick<ServerUser, "name" | "type" | "bio" | "photoUrl">;
export function ProfileLink({ id, label }: { id: number; label: string }) {
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState<Profile | null>();
  async function show() {
    setOpen(true);
    setProfile(undefined);
    try {
      setProfile(await request<Profile>("/users/" + id));
    } catch {
      setProfile(null);
    }
  }
  return (
    <>
      <Pressable accessibilityRole="button" onPress={show} style={s.between}>
        <Text style={[c.label, { flex: 1 }]}>{label}</Text>
        <Text style={c.small}>View profile ›</Text>
      </Pressable>
      {open && (
        <Dialog close={() => setOpen(false)}>
          {profile === undefined ? <Text style={s.muted}>Loading profile…</Text> :
            profile === null ? <Action title="Retry profile" secondary press={show} /> : (
              <>
                {!!profile.photoUrl && /^https:\/\//i.test(profile.photoUrl) &&
                  <Image source={profile.photoUrl} style={{ width: 68, height: 68, borderRadius: 34 }} />}
                <Text style={s.title}>{profile.name || "Member"}</Text>
                {!!profile.type && <Text style={c.label}>{profile.type === "LOCAL" ? "Local" : "Tourist"}</Text>}
                <Text style={s.body}>{profile.bio || "No introduction yet."}</Text>
              </>
            )}
          <Action title="Close" secondary press={() => setOpen(false)} />
        </Dialog>
      )}
    </>
  );
}

export function Inbox({ questId, reload }: { questId?: string; reload?: () => void }) {
  const { requests: r } = useQuests();
  const [decision, setDecision] = useState<{ item: Invitation; status: Answer }>();
  const items = r.inbox.filter(item => !questId || String(item.quest?.id) === questId);
  const close = () => setDecision(undefined);
  return (
    <View style={{ gap: 12 }}>
      <View style={s.between}>
        <Text style={s.title}>Received requests</Text>
        <Pressable accessibilityRole="button" onPress={r.refresh} disabled={r.busy}>
          <Text style={c.label}>Refresh</Text>
        </Pressable>
      </View>
      <RequestStatus />
      {r.phase === "ready" && !items.length && <Text style={s.muted}>No pending requests.</Text>}
      {items.map(item => (
        <View key={item.id} style={c.card}>
          <Text style={c.label}>{item.quest?.title || "Quest unavailable"}</Text>
          {item.requester && <ProfileLink id={item.requester.id} label={item.requester.name || "Member"} />}
          {!!item.requester?.bio && <Text style={s.muted}>{item.requester.bio}</Text>}
          {!!item.wishDate && <Text style={c.label}>Preferred date · {item.wishDate.slice(0, 10)}</Text>}
          {!!item.message && <Text style={c.body}>{item.message}</Text>}
          <View style={[s.row, { gap: 10 }]}>
            <Action title="Decline" secondary flex disabled={r.busy || r.phase !== "ready"}
              press={() => setDecision({ item, status: "REJECTED" })} />
            <Action title="Accept" flex disabled={!item.quest || r.busy || r.phase !== "ready"}
              press={() => setDecision({ item, status: "ACCEPTED" })} />
          </View>
        </View>
      ))}
      {decision && items.some(item => item.id === decision.item.id) && (
        <Dialog close={close}>
          <Text style={s.title}>{decision.status === "ACCEPTED" ? "Accept" : "Decline"} request?</Text>
          <Text style={s.body}>{decision.item.requester?.name || "Member"} · {decision.item.quest?.title}</Text>
          <Action title="Confirm" disabled={r.busy || r.phase !== "ready"} press={() => {
            void r.perform("inbox", () => answer(decision.item.id, decision.status)).then(ok => { if (ok) reload?.(); });
            close();
          }} />
          <Action title="Back" secondary press={close} />
        </Dialog>
      )}
    </View>
  );
}

export function RequestButtons({ quest: q, reload }: { quest: Quest; reload: () => void }) {
  const { requests: r } = useQuests();
  const [panel, setPanel] = useState<"join" | "leave">();
  const [message, setMessage] = useState("");
  const [date, setDate] = useState("");
  const mine = r.sent.find(item => item.quest.id === q.id);
  const accepted = mine?.status === "ACCEPTED";
  const pending = mine?.status === "PENDING";
  const owner = r.hosted.some(item => item.id === q.id);
  const today = todayAt();
  const ended = q.period && q.period.end < today;
  const full = q.capacity != null && (q.memberCount ?? 0) >= q.capacity;
  const valid = !date || (!!q.period && date >= q.period.start && date <= q.period.end &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) && validDates({ start: date, end: date }, today));
  const close = () => setPanel(undefined);
  async function submit() {
    const leave = panel === "leave";
    close();
    if (await r.perform(q.id, () => leave ? cancel(q.id) : apply(q.id, message, date))) reload();
  }
  if (r.phase !== "ready" || r.busy) return <View style={{ flex: 1 }}><RequestStatus /></View>;
  if (owner) return (
    <>
      <Action title="Requests" flex press={openInbox} />
      {!!q.memberCount && <Action title="Open chat" flex press={() => openRoom(q.id)} />}
    </>
  );
  if (mine?.verified) return <Text style={s.muted}>Verified</Text>;
  return (
    <>
      {accepted || pending ? (
        <>
          {accepted ? <Action title="Open chat" flex press={() => openRoom(q.id)} /> :
            <Text style={[s.body, { flex: 1 }]}>Pending</Text>}
          <Action title={accepted ? "Leave" : "Cancel"} secondary press={() => setPanel("leave")} />
        </>
      ) : (
        <Action flex title={ended ? "Ended" : full ? "Full" : "Request to join"}
          disabled={!!ended || full} press={() => setPanel("join")} />
      )}
      {panel && (
        <Dialog close={close}>
          <Text style={s.title}>{panel === "join" ? "Request to join?" : accepted ? "Leave this group?" : "Cancel request?"}</Text>
          <Text style={s.body}>{q.title} · {q.date}</Text>
          {panel === "join" ? (
            <>
              <Text style={s.muted}>{!q.author && q.slug
                ? "This sample quest accepts requests immediately."
                : "The host can see your profile and message. Requests expire after 48 hours."}</Text>
              <TextInput accessibilityLabel="Preferred date" style={[c.input, { flex: 0 }]}
                placeholder="YYYY-MM-DD (optional)" maxLength={10} value={date} onChangeText={setDate} />
              {!valid && <Text style={s.muted}>Choose today or a future date within the quest period.</Text>}
              <TextInput accessibilityLabel="Message to host" multiline value={message} onChangeText={setMessage}
                maxLength={200} placeholder="Message to host (optional)" style={[c.input, { flex: 0, minHeight: 76 }]} />
              <Text style={s.muted}>{message.length} / 200</Text>
            </>
          ) : accepted && <Text style={s.muted}>You will lose access to the group chat.</Text>}
          <Action title={panel === "join" ? "Send request" : "Confirm"} disabled={panel === "join" && !valid} press={submit} />
          <Action title="Back" secondary press={close} />
        </Dialog>
      )}
    </>
  );
}

export function RequestInfo({ quest, reload }: { quest: Quest; reload: () => void }) {
  const { requests: r } = useQuests();
  const item = r.sent.find(row => row.quest.id === quest.id);
  if (r.hosted.some(q => q.id === quest.id)) return <Inbox questId={quest.id} reload={reload} />;
  return (
    <View style={{ gap: 6 }}>
      {item?.status && <Text style={c.label}>Your request · {labels[item.status]}</Text>}
      {r.notice?.key === quest.id && <Text style={s.muted}>{r.notice.text}</Text>}
    </View>
  );
}
