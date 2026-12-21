import { Image } from "expo-image";
import { useMemo } from "react";
import {
  View,
  Text,
  Pressable,
  PanResponder,
  Platform,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { centered, move, placement, zoomTo, type Crop } from "./crop";
import { Piece } from "./piece";
import { regions } from "./regions";
import { codes } from "./verification";
import { s, orange } from "@/styles/explore";
import { v } from "@/styles/verify";
import { Notice } from "./flow";
export function frame(region: string) {
  const piece = regions[codes.indexOf(region)];
  return {
    mask: piece?.source,
    aspect: piece
      ? (parseFloat(piece.bounds.width) * 359) /
        (parseFloat(piece.bounds.height) * 335)
      : 1,
  };
}
type Props = { photo: string | number; region: string; crop: Crop };
export function Framed({
  photo,
  region,
  crop,
  size,
  border,
}: {
  photo: string | number;
  region: string;
  crop?: Crop;
  size: number;
  border?: string;
}) {
  const { mask, aspect } = frame(region);
  const width = size * Math.min(aspect, 1),
    height = width / aspect;
  return (
    <View style={{ width, height, alignSelf: "center" }}>
      {mask ? (
        <>
          {border && (
            <Image
              source={mask}
              contentFit="fill"
              tintColor={border}
              style={{
                position: "absolute",
                top: -3,
                left: -3,
                width: width + 6,
                height: height + 6,
              }}
            />
          )}
          <Piece mask={mask} photo={photo} crop={crop} />
        </>
      ) : (
        <View style={{ overflow: "hidden", flex: 1, borderRadius: 20 }}>
          <Image source={photo} style={placement(crop)} contentFit="fill" />
        </View>
      )}
    </View>
  );
}
export function PhotoEditor({
  photo,
  region,
  crop,
  update,
  change,
}: Props & {
  update: (c: Crop | ((prev: Crop) => Crop)) => void;
  change: () => void;
}) {
  const screen = useWindowDimensions();
  const side = Math.min(screen.width, 480);
  const stageHeight = Math.max(
    230,
    Math.min(side * 1.06, screen.height - 330, 470),
  );
  const size = Math.min(side * 0.83, stageHeight * 0.86);
  const { aspect } = frame(region);
  const width = size * Math.min(1, aspect),
    height = width / aspect;
  const drag = useMemo(
    () => createDrag(width, height, update),
    [width, height, update],
  );
  return (
    <>
      <Text style={[v.note, { paddingHorizontal: 20, paddingBottom: 14 }]}>
        Move and pinch so your favorite part fits{" "}
        {region === "ACT" ? "the photo frame" : "the " + region + " piece"}.
      </Text>
      <View
        style={{
          height: stageHeight,
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          backgroundColor: "white",
        }}
      >
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Image
            source={photo}
            style={[StyleSheet.absoluteFill, { opacity: 0.19 }]}
            contentFit="cover"
            blurRadius={4}
          />
        </View>
        <View pointerEvents="none" style={{ width, height }}>
          <Image
            source={photo}
            style={[placement(crop), { opacity: 0.23 }]}
            contentFit="fill"
          />
          <Framed
            photo={photo}
            region={region}
            crop={crop}
            size={size}
            border={orange}
          />
        </View>
        <View
          {...drag.panHandlers}
          accessibilityLabel="Move photo"
          style={[
            StyleSheet.absoluteFill,
            Platform.OS === "web" && { touchAction: "none", cursor: "move" },
          ]}
        />
      </View>
      <View style={v.pad}>
        <View style={[s.row, { gap: 6 }]}>
          <Pressable
            style={v.small}
            onPress={() => update({ ...centered, ratio: crop.ratio })}
          >
            <Text style={v.note}>Reset</Text>
          </Pressable>
          <Pressable style={v.small} onPress={change}>
            <Text style={v.note}>Change photo</Text>
          </Pressable>
          <View style={{ flex: 1 }} />
          {[-1, 1].map((d) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={d < 0 ? "Zoom out" : "Zoom in"}
              key={d}
              style={v.small}
              onPress={() =>
                update((c) =>
                  zoomTo(c, Math.min(4, Math.max(1, c.zoom + d * 0.25))),
                )
              }
            >
              <Text style={v.title}>{d < 0 ? "−" : "+"}</Text>
            </Pressable>
          ))}
        </View>
        <Notice text="You can’t change the photo after verifying." />
      </View>
    </>
  );
}
function createDrag(
  w: number,
  h: number,
  update: (fn: (c: Crop) => Crop) => void,
) {
  let x = 0,
    y = 0,
    span = 0;
  return PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: () => {
      x = 0;
      y = 0;
      span = 0;
    },
    onPanResponderMove: (e, g) => {
      const dx = g.dx - x,
        dy = g.dy - y;
      x = g.dx;
      y = g.dy;
      const [a, b] = e.nativeEvent.touches;
      const next = b ? Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY) : 0;
      const factor = next && span ? next / span : 1;
      span = next;
      update((c) =>
        move(
          zoomTo(c, Math.min(4, Math.max(1, c.zoom * factor))),
          dx,
          dy,
          w,
          h,
        ),
      );
    },
  });
}
