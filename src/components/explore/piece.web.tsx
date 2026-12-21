import { placement, type Crop } from "./crop";
import { Asset } from "expo-asset";
import { Image } from "expo-image";

export function Piece({
  mask,
  photo,
  crop,
}: {
  mask: number;
  crop?: Crop;
  photo: number | string;
}) {
  const url = 'url("' + Asset.fromModule(mask).uri + '")';
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        maskImage: url,
        maskSize: "100% 100%",
        WebkitMaskImage: url,
        WebkitMaskSize: "100% 100%",
      }}
    >
      <Image
        source={photo}
        style={placement(crop)}
        contentFit={crop ? "fill" : "cover"}
      />
    </div>
  );
}
