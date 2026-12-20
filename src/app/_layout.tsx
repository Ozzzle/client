import { useFonts } from "expo-font";
import { Stack } from "expo-router";

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    "Pretendard-Regular": require("@/assets/fonts/Pretendard-Regular.otf"),
    "Pretendard-SemiBold": require("@/assets/fonts/Pretendard-SemiBold.otf"),
    "Pretendard-Bold": require("@/assets/fonts/Pretendard-Bold.otf"),
    "LuckiestGuy-Regular": require("@/assets/fonts/LuckiestGuy-Regular.ttf"),
  });

  if (!fontsLoaded && !fontError) return null;

  return <Stack screenOptions={{ headerShown: false, animation: "none" }} />;
}
