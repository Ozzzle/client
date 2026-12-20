import { StatusBar } from "expo-status-bar";
import {
  type ComponentRef,
  createContext,
  type ReactNode,
  type RefObject,
  useRef,
  useState,
} from "react";
import { Keyboard, Platform, Pressable, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { styles } from "@/styles/fixed-screen";

// 키보드가 올라와도 줄지 않는 부분
export const ScreenContext = createContext<RefObject<ComponentRef<
  typeof View
> | null> | null>(null);

// 스크롤 없는 화면
export function FixedScreen({ children }: { children: ReactNode }) {
  const [height, setHeight] = useState(0);
  const screenRef = useRef<ComponentRef<typeof View>>(null);

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      {/* 입력칸 or 버튼이 아닌 곳을 누르면 키보드 내림 */}
      <Pressable
        style={styles.area}
        onPress={Platform.OS === "web" ? undefined : Keyboard.dismiss}
        accessible={false}
        onLayout={(event) => {
          const next = event.nativeEvent.layout.height;
          const typing =
            Platform.OS !== "web" &&
            TextInput.State.currentlyFocusedInput() != null;
          setHeight((prev) => (typing ? Math.max(prev, next) : next));
        }}
      >
        <View
          ref={screenRef}
          collapsable={false}
          style={[styles.content, height > 0 ? { height } : styles.fill]}
        >
          <ScreenContext.Provider value={screenRef}>
            {children}
          </ScreenContext.Provider>
        </View>
      </Pressable>
    </SafeAreaView>
  );
}

export function Space({ size }: { size: number }) {
  return <View style={{ flex: size }} />;
}
