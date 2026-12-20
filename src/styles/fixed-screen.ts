import { StyleSheet } from "react-native";
import { AuthColors } from "@/constants/auth-theme";

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AuthColors.background },
  area: { flex: 1, overflow: "hidden" },
  content: { paddingHorizontal: 20 },
  fill: { flex: 1 },
});
