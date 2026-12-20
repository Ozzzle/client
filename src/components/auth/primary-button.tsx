import { Pressable, Text } from "react-native";
import { styles } from "@/styles/primary-button";

type Props = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  bold?: boolean;
};

export function PrimaryButton({ title, onPress, disabled, bold }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.label, bold && styles.bold]}>{title}</Text>
    </Pressable>
  );
}
