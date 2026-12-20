import { StatusBar } from "expo-status-bar";
import { Text, View } from "react-native";

import { styles } from "@/styles/tab-screen";

// 각 탭별 임시화면
export function TabScreen({ title }: { title: string }) {
  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}
