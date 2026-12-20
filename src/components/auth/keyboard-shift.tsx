import {
  createContext,
  type ComponentRef,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Keyboard, Platform, TextInput, View } from "react-native";

import { ScreenContext } from "@/components/auth/fixed-screen";
import { styles } from "@/styles/keyboard-shift";

const GAP = 16;
const InputFocusContext = createContext<() => void>(() => {});

export const useInputFocus = () => useContext(InputFocusContext);

type FocusedInput = ReturnType<typeof TextInput.State.currentlyFocusedInput>;

export function measureKeyboardTop(
  screen: ComponentRef<typeof View> | null | undefined,
  callback: (keyboardTop: number) => void,
) {
  const keyboard = Keyboard.metrics();
  if (!screen || !keyboard) return;

  screen.measureInWindow((_x, screenY, _width, screenHeight) => {
    callback(
      Platform.OS === "android"
        ? screenY + screenHeight - keyboard.height
        : keyboard.screenY,
    );
  });
}

export function KeyboardShift({ children }: { children: ReactNode }) {
  const [offset, setOffset] = useState(0);
  const screenRef = useContext(ScreenContext);
  const anchorRef = useRef<ComponentRef<typeof View>>(null);
  const contentRef = useRef<ComponentRef<typeof View>>(null);
  const inputRef = useRef<FocusedInput | null>(null);

  const reveal = () => {
    const input = inputRef.current;
    const anchor = anchorRef.current;
    const content = contentRef.current;
    if (!input || !anchor || !content) return;
    if (TextInput.State.currentlyFocusedInput() !== input) return;

    measureKeyboardTop(screenRef?.current, (keyboardTop) => {
      anchor.measureInWindow((_left, anchorY) => {
        input.measureLayout(content, (_inputX, top, _inputWidth, height) => {
          setOffset(Math.max(0, anchorY + top + height + GAP - keyboardTop));
        });
      });
    });
  };

  const onInputFocus = () => {
    if (Platform.OS === "web") return;
    inputRef.current = TextInput.State.currentlyFocusedInput();
    reveal();
  };

  useEffect(() => {
    const show = Keyboard.addListener("keyboardDidShow", reveal);
    const hide = Keyboard.addListener("keyboardDidHide", () => setOffset(0));
    return () => {
      show.remove();
      hide.remove();
    };
  });

  return (
    <InputFocusContext.Provider value={onInputFocus}>
      <View ref={anchorRef} collapsable={false} style={styles.box}>
        <View
          ref={contentRef}
          collapsable={false}
          style={[styles.box, { top: -offset }]}
        >
          {children}
        </View>
      </View>
    </InputFocusContext.Provider>
  );
}
