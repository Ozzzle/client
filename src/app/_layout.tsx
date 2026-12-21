import { QuestProvider } from "@/components/explore/quests";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    InterRegular: require("@/assets/fonts/Inter_400Regular.ttf"),
    InterMedium: require("@/assets/fonts/Inter_500Medium.ttf"),
    PoppinsMedium: require("@/assets/fonts/Poppins_500Medium.ttf"),
    PoppinsSemiBold: require("@/assets/fonts/Poppins_600SemiBold.ttf"),
    "Pretendard-Regular": require("@/assets/fonts/Pretendard-Regular.otf"),
    "Pretendard-SemiBold": require("@/assets/fonts/Pretendard-SemiBold.otf"),
    "Pretendard-Bold": require("@/assets/fonts/Pretendard-Bold.otf"),
    PoppinsRegular: require("@/assets/fonts/Poppins_400Regular.ttf"),
    PoppinsBold: require("@/assets/fonts/Poppins_700Bold.ttf"),
  });

  if (!fontsLoaded && !fontError) return null;

  return (
    <QuestProvider>
      <Stack screenOptions={{ headerShown: false, animation: "none" }} />
    </QuestProvider>
  );
}
