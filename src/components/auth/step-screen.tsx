import { Image } from "expo-image";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, Text, useWindowDimensions, View } from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FixedScreen, Space } from "@/components/auth/fixed-screen";
import { KeyboardShift } from "@/components/auth/keyboard-shift";
import { PrimaryButton } from "@/components/auth/primary-button";
import { ProgressDots } from "@/components/auth/progress-dots";
import { styles } from "@/styles/step-screen";

type Props = {
  step: 0 | 1 | 2;
  title: string;
  buttonTitle: string;
  disabled: boolean;
  onPress: () => void;
  children: ReactNode;
};

export function StepScreen({ step, title, children, ...button }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const titleSize = Math.min(28, width * 0.08);
  const availableHeight = height - insets.top - insets.bottom;
  const space = Math.min(1, Math.max(0, (availableHeight - 500) / 280));
  const headerTop = Math.max(8, 70 * space - insets.top);

  return (
    <FixedScreen>
      <View style={[styles.header, styles.top, { marginTop: headerTop }]}>
        <Pressable
          style={styles.back}
          onPress={() => router.back()}
          hitSlop={12}
        >
          <Image
            source={require("@/assets/images/auth/arrow-back.svg")}
            style={styles.backIcon}
            tintColor="#787878"
          />
          <Text style={styles.backText}>
            {step === 2 && !button.disabled ? "Back" : "Sign up"}
          </Text>
        </Pressable>
        <ProgressDots step={step} />
      </View>

      <View style={{ height: 36 * space }} />
      <View style={{ minHeight: 150 * space }}>
        <Text
          style={[
            styles.title,
            styles.top,
            { fontSize: titleSize, lineHeight: titleSize * 1.2 },
          ]}
        >
          {title}
        </Text>
      </View>
      <KeyboardShift>{children}</KeyboardShift>
      <Space size={3} />

      <View style={{ paddingBottom: Math.max(10, 52 * space - insets.bottom) }}>
        <PrimaryButton
          variant={step === 2 ? "start" : "next"}
          title={button.buttonTitle}
          disabled={button.disabled}
          onPress={button.onPress}
        />
      </View>
    </FixedScreen>
  );
}
