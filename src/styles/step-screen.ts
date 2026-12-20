import { StyleSheet } from "react-native";

import { AuthColors, AuthFonts } from "@/constants/auth-theme";

export const styles = StyleSheet.create({
  top: { zIndex: 1, backgroundColor: AuthColors.background },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 8,
  },
  back: { flexDirection: "row", alignItems: "center", gap: 12 },
  backIcon: { width: 24, height: 24 },
  backText: {
    fontFamily: AuthFonts.regular,
    fontSize: 18,
    color: AuthColors.primary,
  },
  dots: { flexDirection: "row", gap: 4 },
  dot: { height: 12, borderRadius: 6 },
  title: {
    fontFamily: AuthFonts.title,
    textAlign: "center",
    color: AuthColors.primary,
  },
  footer: { paddingBottom: 16 },
});
