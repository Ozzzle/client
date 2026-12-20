import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Animated, View } from "react-native";

import { useSignup } from "@/components/auth/signup-context";
import { AuthColors } from "@/constants/auth-theme";
import { styles } from "@/styles/step-screen";

// 회원가입 진행 부분
export function ProgressDots({ step }: { step: 0 | 1 | 2 }) {
  const { progress } = useSignup();

  useFocusEffect(
    useCallback(() => {
      Animated.timing(progress, {
        toValue: step,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }, [progress, step]),
  );

  return (
    <View style={styles.dots}>
      {[0, 1, 2].map((i) => {
        const range = {
          inputRange: [i - 1, i, i + 1],
          extrapolate: "clamp" as const,
        };
        return (
          <Animated.View
            key={i}
            style={[
              styles.dot,
              {
                width: progress.interpolate({
                  ...range,
                  outputRange: [13, 28, 13],
                }),
                backgroundColor: progress.interpolate({
                  ...range,
                  outputRange: [
                    AuthColors.dot,
                    AuthColors.primary,
                    AuthColors.dot,
                  ],
                }),
              },
            ]}
          />
        );
      })}
    </View>
  );
}
