import { StyleSheet } from "react-native";

import { AuthColors, AuthFonts } from "@/constants/auth-theme";

export const styles = StyleSheet.create({
  area: {
    paddingHorizontal: 20,
    paddingTop: 8,
    backgroundColor: AuthColors.background,
  },
  bar: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    height: 66,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 12,
    userSelect: "none",
    borderRadius: 999,
    backgroundColor: AuthColors.white,
    boxShadow: "0px 0px 8px rgba(240, 152, 38, 0.1)",
  },
  tab: {
    flex: 1,
    alignItems: "center",
    alignSelf: "stretch",
    justifyContent: "center",
  },
  icon: { width: 24, height: 24, marginBottom: 1 },
  label: {
    userSelect: "none",
    fontFamily: AuthFonts.regular,
    fontSize: 13,
    lineHeight: 19.5,
    letterSpacing: -0.13,
    color: "#7B7F6F",
  },
  activeLabel: { color: AuthColors.primary },
});
