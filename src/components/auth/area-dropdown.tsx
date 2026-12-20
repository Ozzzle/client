import { Image } from "expo-image";
import { useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { styles } from "@/styles/area-dropdown";

// 시안에는 목록이 없어서 임시로 넣은 값
const AREAS = [
  "Sydney (NSW)",
  "Melbourne (VIC)",
  "Brisbane (QLD)",
  "Perth (WA)",
  "Adelaide (SA)",
  "Hobart (TAS)",
  "Canberra (ACT)",
  "Darwin (NT)",
];

type Props = { value: string; onChange: (area: string) => void };

export function AreaDropdown({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable
        style={[styles.box, value !== "" && styles.filled]}
        onPress={() => setOpen(true)}
      >
        <Text style={styles.text}>{value || "Area of Stay"}</Text>
        <Image
          source={require("@/assets/images/auth/arrow-down.svg")}
          style={styles.arrow}
        />
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="none"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <View style={styles.sheet}>
            {AREAS.map((area) => (
              <Pressable
                key={area}
                style={styles.item}
                onPress={() => {
                  onChange(area);
                  setOpen(false);
                }}
              >
                <Text style={[styles.text, area === value && styles.orange]}>
                  {area}
                </Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}
