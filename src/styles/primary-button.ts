import { StyleSheet } from "react-native";

import { AuthColors, AuthFonts } from "@/constants/auth-theme";

export const styles = StyleSheet.create({
  button: {
    height: 55,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
  },
  account: { backgroundColor: AuthColors.account },
  start: { backgroundColor: AuthColors.primary },
  next: { backgroundColor: "#444444" },
  pressed: { opacity: 0.8 },
  disabled: { backgroundColor: AuthColors.disabled },
  label: {
    fontFamily: "InterMedium",
    fontSize: 20,
    color: AuthColors.white,
  },
  bold: { fontFamily: AuthFonts.semiBold },
});
