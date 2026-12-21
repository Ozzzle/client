import { Pressable, Text } from "react-native";
import { styles } from "@/styles/primary-button";

type Props = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: "account" | "next" | "start";
};

export function PrimaryButton({ title, onPress, disabled, variant = "account" }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        styles[variant],
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.label, variant !== "account" && styles.bold]}>{title}</Text>
    </Pressable>
  );
}
