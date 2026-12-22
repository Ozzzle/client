import { openInbox } from "@/components/explore/requests";
import { tabClearance } from "@/styles/tab-bar";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Dialog } from "@/components/explore/cards";
import { EditProfile } from "@/components/profile/edit-profile";
import { Action } from "@/components/explore/flow";
import { fetchCities, fetchMe, type ServerUser } from "@/lib/api";
import { signOutAll } from "@/lib/auth";
import { auth } from "@/lib/firebase";
import { s } from "@/styles/explore";
import { styles as p } from "@/styles/profile";

function useAccount() {
  const [account, setAccount] = useState(auth.currentUser);
  const [profile, setProfile] = useState<ServerUser>();
  const [state, setState] = useState<"loading" | "error" | "ready">("loading");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let current = true;
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      setAccount(user);
      setProfile(undefined);
      if (!user) {
        setState("ready");
        return;
      }
      setState("loading");
      try {
        const data = await fetchMe();
        if (current && auth.currentUser?.uid === user.uid) {
          setProfile(data.user);
          setState("ready");
        }
      } catch {
        if (current && auth.currentUser?.uid === user.uid) setState("error");
      }
    });
    return () => {
      current = false;
      unsubscribe();
    };
  }, [retry]);
  return {
    account,
    profile,
    setProfile,
    state,
    reload: () => setRetry((n) => n + 1),
  };
}

export default function ProfileScreen() {
  const data = useAccount();
  return <ProfileContent key={data.account?.uid ?? "guest"} {...data} />;
}
function ProfileContent({
  account,
  profile,
  setProfile,
  state,
  reload,
}: ReturnType<typeof useAccount>) {
  const insets = useSafeAreaInsets();
  const [panel, setPanel] = useState<"edit" | "logout" | null>(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const close = () => {
    if (!busy) {
      setPanel(null);
      setError(false);
    }
  };
  const name =
    profile?.name?.trim() ||
    account?.displayName ||
    account?.email?.split("@")[0] ||
    (state === "loading" ? "…" : "Guest");
  const photo = profile?.photoUrl || account?.photoURL;
  const [cities, setCities] = useState<{ id: number; name: string }[]>([]);
  useEffect(() => {
    if (profile?.regionId != null) fetchCities().then(setCities).catch(() => setCities([]));
  }, [profile?.regionId]);
  const fields = [
    ["Area", profile?.regionId != null ? cities.find(c => c.id === profile.regionId)?.name ?? "Region " + profile.regionId : null],
    ["Bio", profile?.bio],
  ];
  async function leave() {
    if (busy || !account || auth.currentUser?.uid !== account.uid) return;
    setBusy(true);
    setError(false);
    try {
      await signOutAll();
      setPanel(null);
      router.replace("/login");
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  function menu(label: string, open: () => void) {
    return (
      <Pressable
        key={label}
        accessibilityRole="button"
        onPress={open}
        style={({ pressed }) => [
          s.between,
          p.menu,
          pressed && { opacity: 0.55 },
        ]}
      >
        <Text style={s.body}>{label}</Text>
        <View style={s.row}>
          <Image
            source={require("@/assets/images/explore/right.svg")}
            style={{ width: 16, height: 16 }}
          />
        </View>
      </Pressable>
    );
  }
  return (
    <ScrollView
      style={s.screen}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingTop: insets.top + 8,
        paddingHorizontal: 20,
        paddingBottom: tabClearance(insets.bottom) + 20,
      }}
    >
      <Text style={p.title}>Profile</Text>
      <View style={p.identity}>
        {photo ? (
          <Image source={photo} style={p.avatar} />
        ) : (
          <View style={p.avatar}>
            <Text style={p.initial}>{Array.from(name)[0]?.toUpperCase()}</Text>
          </View>
        )}
        <Text style={p.name}>{name}</Text>
        {profile?.type && (
          <Text style={[p.badge, profile.type === "LOCAL" && p.local]}>
            {profile.type === "LOCAL" ? "Local" : "Tourist"}
          </Text>
        )}
      </View>
      <View style={p.details}>
        {fields.map(([label, value]) => (
          <View key={label}>
            <Text style={p.label}>{label}</Text>
            <Text style={s.body}>
              {value ||
                (state === "loading"
                  ? "…"
                  : state === "error"
                    ? "Unavailable"
                    : "Not set")}
            </Text>
          </View>
        ))}
        {state === "error" && (
          <Pressable accessibilityRole="button" onPress={reload}>
            <Text style={p.link}>Could not load profile. Try again</Text>
          </Pressable>
        )}
      </View>
      <View style={{ marginTop: 12 }}>
        {profile && menu("Edit profile", () => setPanel("edit"))}
        {account && menu("Received requests", openInbox)}
        {menu("All quests", () => router.push("/my-quests"))}
        {menu("Liked quests", () =>
          router.push({ pathname: "/my-quests", params: { view: "liked" } }),
        )}
      </View>
      {account ? (
        <View style={p.account}>
          <Text style={p.label}>Signed in as</Text>
          <Text style={s.body}>
            {profile?.email || account.email || "No email"}
          </Text>
          <Pressable
            accessibilityRole="button"
            style={p.logout}
            onPress={() => setPanel("logout")}
          >
            <Text style={p.link}>Log out</Text>
          </Pressable>
        </View>
      ) : (
        state === "ready" && (
          <Pressable
            accessibilityRole="button"
            style={p.logout}
            onPress={() => router.push("/login")}
          >
            <Text style={p.link}>Log in</Text>
          </Pressable>
        )
      )}
      {panel === "edit" && account && profile && (
        <EditProfile
          uid={account.uid}
          user={profile}
          close={close}
          saved={(updated) => {
            setProfile(updated);
            close();
          }}
        />
      )}
      {panel === "logout" && (
        <Dialog close={close}>
          <Text style={s.title}>Log out?</Text>
          <Text style={s.muted}>
            Your demo activities will be cleared. Your account likes will be kept.
          </Text>
          {error && (
            <Text style={p.warning}>Could not log out. Please try again.</Text>
          )}
          <View style={s.row}>
            <Action
              flex
              secondary
              title="Cancel"
              disabled={busy}
              press={close}
            />
            <Action
              flex
              title={busy ? "Logging out…" : "Log out"}
              disabled={busy}
              press={leave}
            />
          </View>
        </Dialog>
      )}
    </ScrollView>
  );
}
