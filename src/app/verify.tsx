import { phase } from "@/components/chat/rooms";
import { Image } from "expo-image";
import { Asset } from "expo-asset";
import * as Picker from "expo-image-picker";
import * as Location from "expo-location";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState, useRef } from "react";
import {
  ActivityIndicator,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useQuests } from "@/components/explore/quests";
import { distance } from "@/components/explore/verification";
import { PhotoEditor, Framed, frame } from "@/components/explore/photo-editor";
import {
  Action,
  Footer,
  Header,
  Notice,
  monthName,
} from "@/components/explore/flow";
import { centered } from "@/components/explore/crop";
import { Dialog } from "@/components/explore/cards";
import { s, orange } from "@/styles/explore";
import { v } from "@/styles/verify";

type Stage = "start" | "fit" | "note" | "checking";
export default function Verify() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { quests, entries, active, complete, chat } = useQuests();
  const q = quests.find((x) => x.id === id);
  const [month] = useState(() => monthName(Date.now()));
  const [stage, setStage] = useState<Stage>("start");
  const [photo, setPhoto] = useState<string | number>();
  const [crop, setCrop] = useState({ ...centered, ratio: 1 });
  const [note, setNote] = useState("");
  const group = !!q && q.type !== "Season";
  const room = chat.rooms[id];
  const [checkedAt, setCheckedAt] = useState(Date.now);
  const [demo, setDemo] = useState<boolean>(__DEV__ || group);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [location, setLocation] = useState<{ metres: number; time: number }>();
  const [permission, setPermission] = useState<
    "camera" | "location" | "change" | null
  >(null);
  const [wrongDate, setWrongDate] = useState(false);
  const pending = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      if (stage === "start") return false;
      if (stage !== "checking") setStage(stage === "fit" ? "start" : "fit");
      return true;
    });
    return () => listener.remove();
  }, [stage]);
  const existing = entries.some((e) => e.quest.id === id);
  if (
    !q ||
    !active.includes(id) ||
    (group &&
      (!room || !["today", "after"].includes(phase(room, checkedAt)))) ||
    existing
  )
    return (
      <View style={[v.root, v.pad, { justifyContent: "center" }]}>
        <Text style={v.title}>
          {existing
            ? "Activity already saved"
            : group
              ? "Group verification unavailable"
              : "Start a season quest first"}
        </Text>
        <Action
          title={existing ? "View record" : "Browse quests"}
          press={() =>
            router.replace(
              existing ? { pathname: "/record", params: { id } } : "/quest",
            )
          }
        />
      </View>
    );
  const quest = q;
  const { aspect, mask } = frame(q.region);

  const far = location !== undefined && location.metres > (quest.radiusM ?? 500);
  function startFit(source: string | number, ratio: number, sample: boolean) {
    setPhoto(source);
    setCrop({ ...centered, ratio: ratio / aspect });
    setDemo(sample || demo);
    setError("");
    setStage("fit");
    setPermission(null);
  }
  function sample() {
    const asset = Asset.fromModule(quest.photo);
    startFit(quest.photo, (asset.width || 1) / (asset.height || 1), true);
  }
  async function pick(camera: boolean) {
    setPermission(null);
    setError("");
    setWrongDate(false);
    try {
      if (
        camera &&
        Platform.OS !== "web" &&
        !(await Picker.requestCameraPermissionsAsync()).granted
      ) {
        setError(
          "Camera access denied. Choose from gallery or enable camera access in Settings.",
        );
        return;
      }
      const options: Picker.ImagePickerOptions = {
        mediaTypes: ["images"],
        quality: 0.9,
        exif: !demo && Platform.OS !== "web",
      };
      const result = camera
        ? await Picker.launchCameraAsync(options)
        : await Picker.launchImageLibraryAsync(options);
      if (result.canceled) return;
      const image = result.assets[0];
      if (!image.width || !image.height) {
        setError("Unable to read this photo. Choose another.");
        return;
      }
      const taken = String(image.exif?.DateTimeOriginal ?? "")
        .slice(0, 10)
        .replaceAll(":", "-");
      if (!demo && /^\d{4}-\d{2}-\d{2}$/.test(taken)) {
        const [from, until] = quest.period ? [quest.period.start, quest.period.end] : period(quest.id);
        if (
          taken < from ||
          taken > until ||
          (quest.slug === "rfds" && taken === "2026-12-25")
        ) {
          setWrongDate(true);
          return;
        }
      }
      startFit(image.uri, image.width / image.height, false);
    } catch {
      setError("Could not open the photo. Please try again.");
    }
  }
  async function locate() {
    setPermission(null);
    setBusy(true);
    setLocation(undefined);
    setError("");
    try {
      if (!(await Location.requestForegroundPermissionsAsync()).granted) {
        setError(
          "Location access denied. Enable it in Settings or use Demo mode.",
        );
        return;
      }
      const { coords } = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      if (coords.accuracy == null || coords.accuracy > 500) {
        setError("Location accuracy is too low. Please retry.");
        return;
      }
      setLocation({
        metres: distance(quest.id, coords.latitude, coords.longitude, quest.point),
        time: Date.now(),
      });
    } catch {
      setError("Location unavailable. Please retry or use Demo mode.");
    } finally {
      setBusy(false);
    }
  }
  async function submit() {
    if (photo === undefined || pending.current) return;
    pending.current = true;
    setStage("checking");
    try {
      const [loaded] = await Promise.all([
        Image.loadAsync(photo),
        new Promise((resolve) => setTimeout(resolve, 650)),
      ]);
      if (!mounted.current) return;
      if (!loaded.width || !loaded.height) throw new Error();
      if (!demo && (!location || far || Date.now() - location.time > 120000)) {
        setError(`Check your location within ${quest.radiusM ?? 500} m before verifying.`);
        setStage("note");
        return;
      }
      if (
        group &&
        (!room || !["today", "after"].includes(phase(room, Date.now())))
      ) {
        setCheckedAt(Date.now());
        setStage("start");
        return;
      }
      complete({
        quest,
        photo,
        crop,
        note: note.trim(),
        time: Date.now(),
        demo,
      });
      router.replace({
        pathname: "/record",
        params: { id: quest.id, fresh: "1" },
      });
    } catch {
      setError("Could not read your photo. Go back and change the photo.");
      setStage("note");
    } finally {
      pending.current = false;
    }
  }
  const message = error ? (
    <Text accessibilityRole="alert" style={[v.note, { color: "#aa3922" }]}>
      {error}
    </Text>
  ) : null;
  const pin = (
    <Image
      source={require("@/assets/images/verify/Pin.svg")}
      style={{ width: 24, height: 24 }}
      tintColor={far && !demo ? "#c0392b" : "#428662"}
    />
  );
  const shape = mask ? (
    <Image
      source={mask}
      style={{ width: 54, height: 54 }}
      tintColor={orange}
      contentFit="contain"
    />
  ) : (
    pin
  );
  const buttons = (
    <>
      <Action
        title="Take photo"
        icon={require("@/assets/images/verify/Camera1.svg")}
        disabled={!demo && far}
        press={() => setPermission("camera")}
      />
      <Action
        title="Choose from gallery"
        icon={require("@/assets/images/verify/Image.svg")}
        secondary
        press={() => pick(false)}
      />
    </>
  );
  if (stage === "checking")
    return (
      <View style={[v.root, v.center]}>
        {shape}
        <ActivityIndicator color={orange} />
        <Text style={v.title}>Checking your photo…</Text>
        <Text style={v.note}>Please keep the app open.</Text>
      </View>
    );
  return (
    <KeyboardAvoidingView
      style={v.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Header
        title={
          { start: "Verify", fit: "Fit your photo", note: "Add a note" }[stage]
        }
        back={() => {
          setError("");
          if (stage === "start") router.back();
          else setStage(stage === "note" ? "fit" : "start");
        }}
      />
      {stage === "start" ? (
        <>
          <ScrollView contentContainerStyle={v.pad}>
            <View style={[s.row, { gap: 12, marginBottom: 6 }]}>
              <Image
                source={q.photo}
                style={{ width: 62, height: 62, borderRadius: 15 }}
              />
              <View style={{ flex: 1 }}>
                <Text style={v.label}>{q.title}</Text>
                <Text style={v.note}>{q.date}</Text>
              </View>
            </View>
            <Pressable
              accessibilityRole="button"
              disabled={busy || demo}
              onPress={() => setPermission("location")}
              style={v.card}
            >
              {pin}
              <View style={{ flex: 1 }}>
                <Text style={v.label}>
                  {demo
                    ? "Demo mode · GPS skipped"
                    : busy
                      ? "Checking…"
                      : location
                        ? Math.round(location.metres) + " m from the spot"
                        : "Check my location"}
                </Text>
                <Text style={v.note}>
                  {!demo && location && !far
                    ? "You’re close enough to verify"
                    : `Within ${quest.radiusM ?? 500} m of the quest spot`}
                </Text>
              </View>
              {!demo && <Text style={v.title}>↻</Text>}
            </Pressable>
            <View style={v.card}>
              {shape}
              <View style={{ flex: 1 }}>
                <Text style={v.label}>
                  {mask
                    ? "Goes into your " + q.region + " piece"
                    : "ACT activity log"}
                </Text>
                <Text style={v.note}>{month} puzzle</Text>
              </View>
            </View>
            {far && !demo && (
              <Notice text="You’re too far away. You can choose a photo now and recheck your location before verifying." />
            )}
            {message}
            <View style={{ flex: 1 }} />
            <Pressable
              accessibilityRole="checkbox"
              disabled={group}
              accessibilityState={{ checked: demo }}
              onPress={() => {
                setDemo(!demo);
                setError("");
                setLocation(undefined);
              }}
            >
              <Text style={v.note}>
                {demo ? "☑" : "☐"} Demo mode · skip GPS
              </Text>
            </Pressable>
            <Pressable onPress={sample}>
              <Text style={[v.note, { textDecorationLine: "underline" }]}>
                Try with sample photo
              </Text>
            </Pressable>
          </ScrollView>
          <Footer>{buttons}</Footer>
        </>
      ) : stage === "fit" && photo !== undefined ? (
        <>
          <ScrollView keyboardShouldPersistTaps="handled">
            <PhotoEditor
              photo={photo}
              region={q.region}
              crop={crop}
              update={setCrop}
              change={() => setPermission("change")}
            />
            {message}
          </ScrollView>
          <Footer>
            <Action
              title="Next"
              press={() => {
                setError("");
                setStage("note");
              }}
            />
          </Footer>
        </>
      ) : photo !== undefined ? (
        <>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={v.pad}
          >
            <Framed region={q.region} photo={photo} size={228} crop={crop} />
            <Text style={[v.note, { textAlign: "center" }]}>
              {q.region}
              {mask ? " piece" : ""} · {month}
              {demo ? " · Demo" : ""}
            </Text>
            <View style={s.between}>
              <Text style={v.note}>One-line note (optional)</Text>
              <Text style={v.note}>{note.length}/100</Text>
            </View>
            <TextInput
              style={v.input}
              placeholder="What stood out today?"
              value={note}
              onChangeText={setNote}
              maxLength={100}
            />
            <Notice text="Only you can see this record. It can’t be edited after verification. Reloading clears this preview." />
            {message}
            {!demo && (
              <Pressable
                style={v.card}
                disabled={busy}
                onPress={() => setPermission("location")}
              >
                {pin}
                <Text style={[v.note, { flex: 1 }]}>
                  {busy
                    ? "Checking…"
                    : location && !far
                      ? "Location confirmed · Recheck"
                      : far
                        ? `Outside ${quest.radiusM ?? 500} m · Retry`
                        : "Check my location"}
                </Text>
              </Pressable>
            )}
          </ScrollView>
          <Footer>
            <Action
              title={demo ? "Verify demo" : "Verify"}
              disabled={busy || (!demo && (!location || far))}
              press={submit}
            />
          </Footer>
        </>
      ) : null}
      {permission && (
        <Dialog close={() => setPermission(null)}>
          {permission === "change" ? (
            <>
              <Text style={v.title}>Change photo</Text>
              {buttons}
              <Action
                title="Cancel"
                secondary
                press={() => setPermission(null)}
              />
            </>
          ) : (
            <>
              <Text style={v.title}>
                {permission === "camera"
                  ? "Allow camera access"
                  : "Allow location access"}
              </Text>
              <Text style={v.note}>
                {permission === "camera"
                  ? "Take one photo for this quest."
                  : "Check your distance from the approximate quest spot."}{" "}
                Your photo and location stay on this device.
              </Text>
              <Action
                title="Continue"
                press={() => (permission === "camera" ? pick(true) : locate())}
              />
              <Action
                title="Not now"
                secondary
                press={() => setPermission(null)}
              />
            </>
          )}
        </Dialog>
      )}
      {wrongDate && (
        <Dialog close={() => setWrongDate(false)}>
          <Text style={v.title}>This photo doesn’t match</Text>
          <Text style={v.note}>
            Choose a photo taken during the quest, {quest.date}.
          </Text>
          <Action title="Pick another" press={() => pick(false)} />
          <Action title="Close" secondary press={() => setWrongDate(false)} />
        </Dialog>
      )}
    </KeyboardAvoidingView>
  );
}
function period(id: string) {
  switch (id) {
    case "lights":
      return ["2026-11-27", "2026-12-27"];
    case "harbour":
    case "salamanca":
      return ["2026-12-26", "2026-12-26"];
    case "taste":
      return ["2026-12-27", "2027-01-03"];
    default:
      return ["2026-12-01", "2026-12-31"];
  }
}
