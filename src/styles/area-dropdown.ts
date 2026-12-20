import { StyleSheet } from "react-native";

import { AuthColors, AuthFonts } from "@/constants/auth-theme";

export const styles = StyleSheet.create({
  box: {
    height: 53,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: AuthColors.border,
    borderRadius: 16,
  },
  filled: { borderColor: AuthColors.primary },
  text: { fontFamily: AuthFonts.regular, fontSize: 18, color: AuthColors.text },
  orange: { color: AuthColors.primary },
  arrow: { width: 24, height: 24 },
  backdrop: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
  },
  sheet: {
    borderRadius: 16,
    paddingVertical: 8,
    backgroundColor: AuthColors.background,
  },
  item: { paddingHorizontal: 18, paddingVertical: 12 },
});
