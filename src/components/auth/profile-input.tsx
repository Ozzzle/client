import { TextInput, type TextInputProps } from "react-native";

import { useInputFocus } from "@/components/auth/keyboard-shift";
import { AuthColors } from "@/constants/auth-theme";
import { styles } from "@/styles/signup-profile";

type Props = TextInputProps & { value: string };

export function ProfileInput({ style, ...inputProps }: Props) {
  const onFocus = useInputFocus();

  return (
    <TextInput
      style={[styles.input, style, inputProps.value !== "" && styles.filled]}
      placeholderTextColor={AuthColors.text}
      onFocus={onFocus}
      {...inputProps}
    />
  );
}
