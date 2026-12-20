import { StyleSheet } from "react-native";

import { AuthColors, AuthFonts } from "@/constants/auth-theme";

export const styles = StyleSheet.create({
  card: {
    height: 76,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: AuthColors.border,
    borderRadius: 16,
  },
  selected: { borderColor: AuthColors.primary },
  icon: { width: 42, height: 42 },
  title: {
    fontFamily: AuthFonts.semiBold,
    fontSize: 20,
    lineHeight: 28,
    color: AuthColors.text,
  },
  description: {
    fontFamily: AuthFonts.regular,
    fontSize: 16,
    lineHeight: 22,
    color: AuthColors.placeholder,
  },
  orange: { color: AuthColors.primary },
});
