import { Image } from "expo-image";
import { useState } from "react";
import {
  Keyboard,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { s, orange } from "@/styles/explore";
import { v } from "@/styles/verify";
import { c } from "@/styles/create";
import { Action, Footer, Header } from "../explore/flow";
import { places, radiusLabel, type Venue, type Place } from "./model";

function Radius({
  radius,
  change,
}: {
  radius: number;
  change: (value: number) => void;
}) {
  const [width, setWidth] = useState(0);
  const ratio = (radius - 500) / 9500;
  function adjust(x: number) {
    if (width > 24)
      change(
        500 +
          500 *
            Math.round(19 * Math.max(0, Math.min(1, (x - 12) / (width - 24)))),
      );
  }
  return (
    <>
      <View style={s.between}>
        <Text style={v.note}>Verification radius</Text>
        <Text style={v.note}>{radiusLabel(radius)}</Text>
      </View>
      <View
        accessibilityRole="adjustable"
        accessibilityLabel="Verification radius"
        aria-valuemin={500}
        aria-valuemax={10000}
        aria-valuenow={radius}
        aria-valuetext={radiusLabel(radius)}
        accessibilityValue={{
          min: 500,
          max: 10000,
          now: radius,
          text: radiusLabel(radius),
        }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) =>
          change(
            Math.max(
              500,
              Math.min(
                10000,
                radius +
                  (e.nativeEvent.actionName === "increment" ? 500 : -500),
              ),
            ),
          )
        }
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={(e) => adjust(e.nativeEvent.locationX)}
        onResponderMove={(e) => adjust(e.nativeEvent.locationX)}
        style={{
          height: 40,
          justifyContent: "center",
          touchAction: "none",
          cursor: "pointer",
        }}
      >
        <View
          pointerEvents="none"
          style={{ height: 4, backgroundColor: "#ece8e1", borderRadius: 2 }}
        >
          <View
            style={{
              height: 4,
              width: `${ratio * 100}%`,
              backgroundColor: orange,
              borderRadius: 2,
            }}
          />
        </View>
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: Math.max(0, width - 24) * ratio,
            width: 24,
            height: 24,
            borderRadius: 12,
            backgroundColor: orange,
          }}
        />
      </View>
    </>
  );
}

function PlacePreview({ place, radius }: Venue) {
  // Match the design's schematic. Only the external map opens a geographic view.
  const size = 180 + Math.round(((radius - 500) / 9500) * 116);
  return (
    <View style={c.map}>
      <View
        style={{
          position: "absolute",
          width: "150%",
          height: 70,
          top: "61%",
          backgroundColor: "#c9dff2",
          transform: [{ rotate: "-14deg" }],
        }}
      />
      <View
        style={{
          position: "absolute",
          width: 16,
          height: "150%",
          left: "15%",
          backgroundColor: "white",
          transform: [{ rotate: "12deg" }],
        }}
      />
      <View
        style={{
          position: "absolute",
          width: "150%",
          height: 16,
          top: "28%",
          backgroundColor: "white",
          transform: [{ rotate: "6deg" }],
        }}
      />
      <View
        style={{
          position: "absolute",
          width: 12,
          height: "150%",
          left: "67%",
          backgroundColor: "white",
          transform: [{ rotate: "-8deg" }],
        }}
      />
      <View
        style={{
          position: "absolute",
          width: 90,
          height: 70,
          top: 30,
          right: 22,
          borderRadius: 14,
          backgroundColor: "#cfe3c4",
        }}
      />
      <View
        style={{
          position: "absolute",
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 1,
          borderColor: orange,
          backgroundColor: orange + "2e",
        }}
      />
      <Image
        source={require("@/assets/images/create/marker.svg")}
        style={{ width: 40, height: 40, marginBottom: 34 }}
      />
      <Pressable
        accessibilityRole="link"
        onPress={() =>
          Linking.openURL(
            "https://www.google.com/maps/search/?api=1&query=" +
              encodeURIComponent(
                [place.name, place.city, place.region, "Australia"].join(", "),
              ),
          )
        }
        style={{
          position: "absolute",
          right: 12,
          bottom: 10,
          paddingHorizontal: 12,
          paddingVertical: 6,
          borderRadius: 16,
          backgroundColor: "#ffffffeb",
        }}
      >
        <Text style={[v.note, { fontSize: 12 }]}>Open Google Maps ↗</Text>
      </Pressable>
      <Text
        style={[
          v.note,
          { position: "absolute", left: 12, bottom: 16, fontSize: 12 },
        ]}
      >
        Preview · not to scale
      </Text>
    </View>
  );
}

type Props = {
  value?: Venue;
  close: () => void;
  select: (venue: Venue) => void;
};
export function PlacePicker({ value, close, select }: Props) {
  const [query, setQuery] = useState(value?.place.name ?? "");
  const [place, setPlace] = useState<Place | undefined>(value?.place);
  const [radius, setRadius] = useState(value?.radius ?? 500);
  const words = query
    .trim()
    .toLowerCase()
    .split(/[\s,]+/);
  const matches = places.filter((p) =>
    words.every((word) =>
      [p.name, p.city, p.region].join(" ").toLowerCase().includes(word),
    ),
  );
  function choose(item: Place) {
    Keyboard.dismiss();
    setPlace(item);
    setQuery(item.name);
  }
  return (
    <Modal visible animationType="slide" onRequestClose={close}>
      <View style={v.root}>
        <Header creation title="Choose a place" back={close} />
        <View
          style={[
            s.row,
            {
              backgroundColor: "#f7f7f7",
              marginHorizontal: 20,
              marginBottom: 14,
              paddingHorizontal: 18,
              gap: 10,
              borderRadius: 26,
              height: 52,
            },
          ]}
        >
          <Image
            source={require("@/assets/images/create/search.svg")}
            style={c.icon}
          />
          <TextInput
            accessibilityLabel="Search for a place"
            placeholder="Search by place, city or state"
            placeholderTextColor="#888"
            style={[c.input, { flex: 1, height: 52 }]}
            value={query}
            returnKeyType="search"
            autoCorrect={false}
            onChangeText={(text) => {
              setPlace(undefined);
              setQuery(text);
            }}
            onSubmitEditing={() => {
              if (matches.length === 1) choose(matches[0]);
            }}
          />
          {!!query && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear place"
              hitSlop={10}
              onPress={() => {
                setPlace(undefined);
                setQuery("");
              }}
            >
              <Text style={s.title}>×</Text>
            </Pressable>
          )}
        </View>
        {place ? (
          <>
            <ScrollView
              contentContainerStyle={{ flexGrow: 1 }}
              keyboardShouldPersistTaps="handled"
            >
              <PlacePreview place={place} radius={radius} />
              <View style={{ paddingHorizontal: 20, paddingVertical: 18 }}>
                <Text style={[s.title, { fontSize: 18 }]}>{place.name}</Text>
                <Text style={[s.muted, { marginTop: 4, marginBottom: 16 }]}>
                  {place.city} ·{" "}
                  <Text style={{ color: "#b36000" }}>
                    {place.region}
                    {place.region === "ACT" ? "" : " piece"}
                  </Text>
                </Text>
                <Radius radius={radius} change={setRadius} />
                <Text style={[v.note, { fontSize: 13 }]}>
                  Others can see this place. Pick somewhere public.
                </Text>
              </View>
            </ScrollView>
            <Footer>
              <Action
                title="Use this place"
                press={() => select({ place, radius })}
              />
            </Footer>
          </>
        ) : (
          <ScrollView
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 36 }}
          >
            <Text style={[v.note, { marginVertical: 6 }]}>
              {matches.length
                ? "Australia · Suggested places"
                : "No matching places. Try a city or state."}
            </Text>
            {matches.map((item) => (
              <Pressable
                key={item.name}
                accessibilityRole="button"
                onPress={() => choose(item)}
                style={({ pressed }) => [
                  s.row,
                  {
                    paddingVertical: 14,
                    borderBottomWidth: 1,
                    borderColor: "#f1efeb",
                    gap: 12,
                    opacity: pressed ? 0.6 : 1,
                  },
                ]}
              >
                <Image
                  source={require("@/assets/images/create/pin.svg")}
                  style={{ width: 20, height: 20 }}
                />
                <View style={{ flex: 1 }}>
                  <Text style={v.label}>{item.name}</Text>
                  <Text style={v.note}>
                    {item.city} · {item.region}{!item.point && " · Preview only"}
                  </Text>
                </View>
                <Image
                  source={require("@/assets/images/explore/right.svg")}
                  style={{ width: 16, height: 16 }}
                />
              </Pressable>
            ))}
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}
