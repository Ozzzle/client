import { placement, type Crop } from "./crop";
import type { ComponentType, ReactElement } from "react";
import type { ViewProps } from "react-native";
import NativeMask from "@react-native-masked-view/masked-view";
import { Image } from "expo-image";
import { StyleSheet } from "react-native";
// The package declaration extends the legacy NativeMethods mixin.
const MaskedView = NativeMask as unknown as ComponentType<
  ViewProps & { maskElement: ReactElement }
>;
export function Piece({
  mask,
  photo,
  crop,
}: {
  mask: number;
  crop?: Crop;
  photo: number | string;
}) {
  return (
    <MaskedView
      style={StyleSheet.absoluteFill}
      maskElement={
        <Image
          style={StyleSheet.absoluteFill}
          contentFit="fill"
          source={mask}
        />
      }
    >
      <Image
        source={photo}
        style={placement(crop)}
        contentFit={crop ? "fill" : "cover"}
      />
    </MaskedView>
  );
}
