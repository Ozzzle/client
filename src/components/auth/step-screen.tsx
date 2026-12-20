import { Image } from "expo-image";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, Text, useWindowDimensions, View } from "react-native";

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
  const { width } = useWindowDimensions();
  const titleSize = Math.min(32, width * 0.08);

  return (
    <FixedScreen>
      <View style={[styles.header, styles.top]}>
        <Pressable
          style={styles.back}
          onPress={() => router.back()}
          hitSlop={12}
        >
          <Image
            source={require("@/assets/images/auth/arrow-back.svg")}
            style={styles.backIcon}
          />
          <Text style={styles.backText}>Sign up</Text>
        </Pressable>
        <ProgressDots step={step} />
      </View>

      <Space size={1} />
      <Text
        style={[
          styles.title,
          styles.top,
          { fontSize: titleSize, lineHeight: titleSize * 1.2 },
        ]}
      >
        {title}
      </Text>
      <Space size={1} />
      <KeyboardShift>{children}</KeyboardShift>
      <Space size={3} />

      <View style={styles.footer}>
        <PrimaryButton
          bold
          title={button.buttonTitle}
          disabled={button.disabled}
          onPress={button.onPress}
        />
      </View>
    </FixedScreen>
  );
}
