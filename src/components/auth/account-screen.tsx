import { Image } from "expo-image";
import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

import { FixedScreen, Space } from "@/components/auth/fixed-screen";
import { KeyboardShift } from "@/components/auth/keyboard-shift";
import { PrimaryButton } from "@/components/auth/primary-button";
import { AuthColors } from "@/constants/auth-theme";
import { styles } from "@/styles/account-screen";

type Props = {
  children: ReactNode; // 입력칸 (화면마다 여기만 다르다)
  buttonTitle: string;
  onSubmit: () => void;
  googleLabel: string;
  onGooglePress: () => void;
  question: string;
  linkLabel: string;
  onLinkPress: () => void;
};

// 로그인과 회원가입 첫 화면이 같이 쓰는 뼈대 (로고, 구글 버튼, 하단 링크)
export function AccountScreen(props: Props) {
  return (
    <FixedScreen>
      {/* Proportional gaps from the 402 x 874 account screens. */}
      <Space size={194} />
      {/* 입력칸이 올라와도 로고는 제자리에서 맨 위에 보인다 */}
      <View style={styles.top}>
        <Image
          source={require("@/assets/images/auth/logo.svg")}
          style={styles.logo}
          tintColor={AuthColors.primary}
        />
      </View>
      <Space size={176} />

      <KeyboardShift>
        <View style={styles.fields}>{props.children}</View>
        <PrimaryButton title={props.buttonTitle} onPress={props.onSubmit} />
      </KeyboardShift>
      <Space size={32} />

      <View style={styles.social}>
        <Text style={styles.gray}>or continue with</Text>
        <Pressable style={styles.google} onPress={props.onGooglePress}>
          <Image
            source={require("@/assets/images/auth/google.svg")}
            style={styles.googleIcon}
            contentFit="contain"
          />
          <Text style={styles.gray}>{props.googleLabel}</Text>
        </Pressable>
      </View>
      <Space size={20} />

      <View style={styles.bottom}>
        <Text style={styles.gray}>{props.question}</Text>
        <Pressable onPress={props.onLinkPress} hitSlop={8}>
          <Text style={styles.link}>{props.linkLabel}</Text>
        </Pressable>
      </View>
      <Space size={63} />
    </FixedScreen>
  );
}
