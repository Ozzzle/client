import {
  type ComponentRef,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Keyboard, Platform, Text, TextInput, View } from "react-native";

import { ScreenContext } from "@/components/auth/fixed-screen";
import { measureKeyboardTop } from "@/components/auth/keyboard-shift";
import { ProfileInput } from "@/components/auth/profile-input";
import { styles } from "@/styles/signup-profile";

const BIO_MAX = 150;
const GAP = 12; // 칸과 키보드 사이 간격

type Props = { value: string; onChangeText: (bio: string) => void };

export function BioInput({ value, onChangeText }: Props) {
  const [maxHeight, setMaxHeight] = useState<number>();
  const screenRef = useContext(ScreenContext);
  const boxRef = useRef<ComponentRef<typeof View>>(null);
  const inputRef = useRef<ReturnType<
    typeof TextInput.State.currentlyFocusedInput
  > | null>(null);

  const fit = () => {
    const box = boxRef.current;
    const input = inputRef.current;
    if (!box || !input || TextInput.State.currentlyFocusedInput() !== input)
      return;

    measureKeyboardTop(screenRef?.current, (keyboardTop) => {
      box.measureInWindow((_x, y) => setMaxHeight(keyboardTop - GAP - y));
    });
  };

  const handleFocus = () => {
    if (Platform.OS === "web") return;
    inputRef.current = TextInput.State.currentlyFocusedInput();
    fit(); // 키보드가 이미 떠 있는 상태에서 누른 경우
  };

  useEffect(() => {
    const show = Keyboard.addListener("keyboardDidShow", fit);
    const hide = Keyboard.addListener("keyboardDidHide", () =>
      setMaxHeight(undefined),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  });

  return (
    <View ref={boxRef} collapsable={false} style={styles.bioBox}>
      <View style={[styles.bioInner, { maxHeight }]}>
        <ProfileInput
          style={styles.bio}
          placeholder="One-line Bio"
          multiline
          maxLength={BIO_MAX}
          value={value}
          onChangeText={onChangeText}
          onFocus={handleFocus}
          onBlur={() => setMaxHeight(undefined)}
        />
        {value.length > 0 && (
          <Text style={styles.count}>
            {value.length}/{BIO_MAX}
          </Text>
        )}
      </View>
    </View>
  );
}
