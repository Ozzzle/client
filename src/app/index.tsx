import { Image } from "expo-image";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { View } from "react-native";
import { resolveNextRoute } from "@/lib/auth";
import { auth } from "@/lib/firebase";
import { styles } from "@/styles/splash";

export default function SplashScreen() {
  useEffect(() => {
    // 스플래시 -> 로그인 되어 있으면 바로 홈 화면
    const wait = new Promise((resolve) => setTimeout(resolve, 1500));
    const goNext = async () => {
      await auth.authStateReady();
      let next = "/login";
      if (auth.currentUser) {
        try {
          next = await resolveNextRoute();
        } catch {
          next = "/login"; // 서버에 연결이 안 되면 로그인 화면
        }
      }
      await wait;
      router.replace(next as never);
    };
    goNext();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Image
        source={require("@/assets/images/logo-white.svg")}
        style={styles.logo}
        contentFit="contain"
      />
    </View>
  );
}
