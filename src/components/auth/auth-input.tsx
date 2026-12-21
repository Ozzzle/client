import { Image } from "expo-image";
import { TextInput, type TextInputProps, View } from "react-native";

import { useInputFocus } from "@/components/auth/keyboard-shift";
import { AuthColors } from "@/constants/auth-theme";
import { styles } from "@/styles/auth-input";

type Props = TextInputProps & { icon: number };

export function AuthInput({ icon, ...inputProps }: Props) {
  const onFocus = useInputFocus();

  return (
    <View style={styles.box}>
      <Image source={icon} style={styles.icon} tintColor={AuthColors.text} contentFit="contain" />
      <TextInput
        style={styles.input}
        placeholderTextColor={AuthColors.placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        onFocus={onFocus}
        {...inputProps}
      />
    </View>
  );
}
