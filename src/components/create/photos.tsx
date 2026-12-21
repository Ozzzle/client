import { Image } from "expo-image";
import * as Picker from "expo-image-picker";
import { useState } from "react";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { Dialog } from "../explore/cards";
import { quests } from "../explore/december";
import { Action } from "../explore/flow";
import { c } from "@/styles/create";
import { v } from "@/styles/verify";
import { s } from "@/styles/explore";
import type { Photo } from "./model";

const samples = quests.filter((q) =>
  ["yarra", "hosier", "brighton", "bondi", "lights", "kings"].includes(q.id),
);
export function Photos({
  items,
  change,
}: {
  items: Photo[];
  change: (next: Photo[]) => void;
}) {
  const [edit, setEdit] = useState<number | "add" | null>(null);
  const [error, setError] = useState("");
  const close = () => setEdit(null);
  const remaining = 5 - items.length;
  function apply(next: Photo[]) {
    change(next.slice(0, 5));
    setError(
      next.length > 5
        ? "You can add up to 5 photos. Extra photos were skipped."
        : "",
    );
    close();
  }
  async function pick(camera: boolean) {
    close();
    setError("");
    try {
      if (
        camera &&
        Platform.OS !== "web" &&
        !(await Picker.requestCameraPermissionsAsync()).granted
      ) {
        setError("Camera access denied. Choose a photo from your gallery.");
        return;
      }
      const options: Picker.ImagePickerOptions = {
        mediaTypes: ["images"],
        quality: 0.88,
      };
      const result = camera
        ? await Picker.launchCameraAsync(options)
        : await Picker.launchImageLibraryAsync({
            ...options,
            allowsMultipleSelection: remaining > 1,
            selectionLimit: remaining,
            orderedSelection: true,
          });
      if (result.canceled) return;
      const selected = result.assets
        .filter((a) => a.width > 0 && a.height > 0 && a.uri)
        .map((a) => a.uri);
      if (!selected.length) {
        setError("Couldn’t read this photo. Try another.");
        return;
      }
      apply([...items, ...selected]);
    } catch {
      setError("Couldn’t open your photos. Check permissions and try again.");
    }
  }
  function move(from: number, to: number) {
    const next = items.slice();
    const [photo] = next.splice(from, 1);
    next.splice(to, 0, photo);
    apply(next);
  }
  return (
    <>
      <View style={[s.row, { gap: 10 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add photos"
          disabled={!remaining}
          onPress={() => setEdit("add")}
          style={[c.photo, c.addPhoto]}
        >
          <Image
            source={require("@/assets/images/create/camera.svg")}
            style={{ width: 24, height: 24 }}
          />
          <Text style={[v.note, { fontSize: 13 }]}>{items.length}/5</Text>
        </Pressable>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={Platform.OS === "web"}
          style={{ minWidth: 0, flex: 1 }}
          contentContainerStyle={{ gap: 10 }}
          keyboardShouldPersistTaps="handled"
        >
          {items.map((source, i) => (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={"Edit photo " + (i + 1)}
              style={c.photo}
              onPress={() => setEdit(i)}
            >
              <Image
                source={source}
                style={{ width: 84, height: 84 }}
                contentFit="cover"
              />
              {i === 0 && <Text style={c.cover}>Cover</Text>}
            </Pressable>
          ))}
        </ScrollView>
      </View>
      {!!error && <Text style={[v.note, c.error]}>{error}</Text>}
      {edit === "add" && (
        <Dialog close={close}>
          <Text style={s.title}>Add photos</Text>
          <Action title="Choose from gallery" press={() => pick(false)} />
          <Action title="Take photo" secondary press={() => pick(true)} />
          <Text style={v.note}>Or try a demo photo</Text>
          <View style={[s.wrap, { justifyContent: "space-between" }]}>
            {samples.map((q) => (
              <Pressable
                key={q.id}
                disabled={items.includes(q.photo)}
                accessibilityRole="button"
                accessibilityLabel={"Use " + q.title}
                style={{
                  width: "31%",
                  aspectRatio: 1,
                  opacity: items.includes(q.photo) ? 0.32 : 1,
                }}
                onPress={() => apply([...items, q.photo])}
              >
                <Image
                  source={q.photo}
                  style={{ position: "absolute", inset: 0, borderRadius: 12 }}
                />
              </Pressable>
            ))}
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={close}
            style={{ padding: 8, alignItems: "center" }}
          >
            <Text style={s.body}>Cancel</Text>
          </Pressable>
        </Dialog>
      )}
      {typeof edit === "number" && (
        <Dialog close={close}>
          <Image
            source={items[edit]}
            style={{
              width: "100%",
              aspectRatio: 1.45,
              borderRadius: 14,
              backgroundColor: "#f7f7f7",
            }}
            contentFit="contain"
          />
          {edit > 0 && (
            <Action title="Make cover" press={() => move(edit, 0)} />
          )}
          {items.length > 1 && (
            <View style={s.row}>
              <Action
                secondary
                flex
                disabled={edit === 0}
                title="Move left"
                press={() => move(edit, edit - 1)}
              />
              <Action
                secondary
                flex
                disabled={edit === items.length - 1}
                title="Move right"
                press={() => move(edit, edit + 1)}
              />
            </View>
          )}
          <Action
            secondary
            title="Remove photo"
            press={() => apply(items.filter((_, i) => i !== edit))}
          />
          <Pressable
            accessibilityRole="button"
            onPress={close}
            style={{ padding: 8, alignItems: "center" }}
          >
            <Text style={s.body}>Done</Text>
          </Pressable>
        </Dialog>
      )}
    </>
  );
}
