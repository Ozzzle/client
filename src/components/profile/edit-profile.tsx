import { useState } from "react";
import {
  Modal,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Action, Header } from "@/components/explore/flow";
import { Dialog } from "@/components/explore/cards";
import { auth } from "@/lib/firebase";
import { saveProfile, type ServerUser } from "@/lib/api";
import { s } from "@/styles/explore";
import { styles as p } from "@/styles/profile";
import { v } from "@/styles/verify";

export function EditProfile({
  uid,
  user,
  close,
  saved,
}: {
  uid: string;
  user: ServerUser;
  close: () => void;
  saved: (user: ServerUser) => void;
}) {
  const [name, setName] = useState(user.name ?? "");
  const [bio, setBio] = useState(user.bio ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const dirty =
    name.trim() !== (user.name ?? "").trim() ||
    bio.trim() !== (user.bio ?? "").trim();
  const valid =
    name.trim().length >= 2 &&
    name.trim().length <= 20 &&
    bio.trim().length >= 1 &&
    bio.trim().length <= 50;
  function back() {
    if (!busy) {
      if (dirty) setConfirm(true);
      else close();
    }
  }
  async function save() {
    if (!valid || busy || !dirty) return;
    setBusy(true);
    setError(false);
    try {
      if (!auth.currentUser || auth.currentUser.uid !== uid) throw Error();
      const data = { name: name.trim(), bio: bio.trim() };
      await saveProfile(data);
      if (auth.currentUser?.uid === uid) saved({ ...user, ...data });
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal visible animationType="slide" onRequestClose={back}>
      <KeyboardAvoidingView
        style={v.root}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Header title="Edit profile" back={back} />
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[v.pad, { paddingBottom: 42 }]}
        >
          <Text style={v.label}>Name</Text>
          <TextInput
            accessibilityLabel="Name"
            value={name}
            onChangeText={setName}
            editable={!busy}
            maxLength={20}
            style={p.input}
          />
          <Text style={p.label}>2–20 characters · {name.trim().length}/20</Text>
          <Text style={v.label}>Bio</Text>
          <TextInput
            accessibilityLabel="Bio"
            value={bio}
            onChangeText={setBio}
            editable={!busy}
            maxLength={50}
            multiline
            style={[p.input, { minHeight: 90, textAlignVertical: "top" }]}
          />
          <Text style={p.label}>1–50 characters · {bio.trim().length}/50</Text>
          <View style={p.details}>
            {[
              [
                "Type",
                user.type === "LOCAL"
                  ? "Local"
                  : user.type === "TOURIST"
                    ? "Tourist"
                    : "Not set",
              ],
              [
                "Stay",
                user.stayType === "SHORT"
                  ? "Under 30 days"
                  : user.stayType === "LONG"
                    ? "30 days or more"
                    : "Not set",
              ],
              [
                "Area",
                user.regionId == null ? "Not set" : "Region " + user.regionId,
              ],
            ].map(([label, value]) => (
              <View style={s.between} key={label}>
                <Text style={s.muted}>{label}</Text>
                <Text style={s.body}>{value}</Text>
              </View>
            ))}
            <Text style={p.label}>
              These details are set during sign-up and cannot be edited here.
            </Text>
          </View>
          {error && (
            <Text style={p.warning}>
              Could not save your profile. Try again.
            </Text>
          )}
          <Action
            title={busy ? "Saving…" : "Save changes"}
            press={save}
            disabled={!dirty || !valid || busy}
          />
        </ScrollView>
        {confirm && (
          <Dialog close={() => setConfirm(false)}>
            <Text style={s.title}>Discard changes?</Text>
            <Text style={s.muted}>Your edits won’t be saved.</Text>
            <View style={s.row}>
              <Action
                secondary
                flex
                title="Keep editing"
                press={() => setConfirm(false)}
              />
              <Action flex title="Discard" press={close} />
            </View>
          </Dialog>
        )}
      </KeyboardAvoidingView>
    </Modal>
  );
}
