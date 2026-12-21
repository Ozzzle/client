import { StyleSheet } from "react-native";

import { AuthColors, AuthFonts } from "@/constants/auth-theme";

export const styles = StyleSheet.create({
  top: { zIndex: 1, backgroundColor: AuthColors.background },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 0,
  },
  back: { flexDirection: "row", alignItems: "center", gap: 12 },
  backIcon: { width: 24, height: 24 },
  backText: {
    fontFamily: "InterRegular",
    fontSize: 16,
    color: "#787878",
  },
  dots: { flexDirection: "row", gap: 4 },
  dot: { height: 12, borderRadius: 6 },
  title: {
    fontFamily: AuthFonts.title,
    marginLeft: 6,
    letterSpacing: -0.56,
    color: "#2e2e2e",
  },
});
