import { StyleSheet } from "react-native";

import { AuthColors, AuthFonts } from "@/constants/auth-theme";

export const styles = StyleSheet.create({
  button: {
    height: 55,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: AuthColors.primary,
  },
  pressed: { opacity: 0.8 },
  disabled: { backgroundColor: AuthColors.disabled },
  label: {
    fontFamily: AuthFonts.regular,
    fontSize: 20,
    color: AuthColors.white,
  },
  bold: { fontFamily: AuthFonts.semiBold },
});
