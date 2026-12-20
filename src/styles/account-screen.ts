import { StyleSheet } from "react-native";

import { AuthColors, AuthFonts } from "@/constants/auth-theme";

export const styles = StyleSheet.create({
  top: { zIndex: 1, backgroundColor: AuthColors.background },
  logo: { width: 218, height: 54, alignSelf: "center" },
  fields: { height: 175, justifyContent: "flex-end", marginBottom: 24 },
  social: { gap: 12 },
  gray: {
    fontFamily: AuthFonts.regular,
    fontSize: 16,
    lineHeight: 24,
    color: AuthColors.text,
    textAlign: "center",
  },
  google: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    borderRadius: 16,
    backgroundColor: AuthColors.googleBackground,
    boxShadow: "0px 2px 15px rgba(165, 106, 29, 0.1)",
  },
  googleIcon: { width: 30, height: 30, marginHorizontal: 9 },
  bottom: { flexDirection: "row", justifyContent: "center", gap: 8 },
  link: {
    fontFamily: AuthFonts.bold,
    fontSize: 16,
    lineHeight: 24,
    color: AuthColors.primary,
  },
});
