import { StyleSheet } from "react-native";

import { AuthColors, AuthFonts } from "@/constants/auth-theme";

export const styles = StyleSheet.create({
  fields: { flexShrink: 1, gap: 8 },
  input: {
    height: 53,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: AuthColors.border,
    borderRadius: 16,
    fontFamily: AuthFonts.regular,
    fontSize: 18,
    color: AuthColors.text,
  },
  filled: { borderColor: AuthColors.primary },
  bioBox: { height: 151, minHeight: 72, flexShrink: 1 },
  bioInner: { height: "100%", minHeight: 72 },
  bio: {
    height: "100%",
    paddingTop: 12,
    paddingBottom: 30,
    textAlignVertical: "top",
  },
  count: {
    position: "absolute",
    right: 16,
    bottom: 8,
    pointerEvents: "none",
    fontFamily: AuthFonts.regular,
    fontSize: 13,
    color: AuthColors.placeholder,
  },
});
