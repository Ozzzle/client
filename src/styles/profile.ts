import { StyleSheet } from "react-native";

import { AuthColors, AuthFonts } from "@/constants/auth-theme";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
    backgroundColor: AuthColors.background,
  },
  title: {
    fontFamily: AuthFonts.regular,
    fontSize: 16,
    color: AuthColors.text,
  },
  email: {
    fontFamily: AuthFonts.regular,
    fontSize: 14,
    color: AuthColors.placeholder,
  },
  logout: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AuthColors.border,
    backgroundColor: AuthColors.white,
  },
  logoutText: {
    fontFamily: AuthFonts.semiBold,
    fontSize: 16,
    color: AuthColors.primary,
  },
  withdrawText: {
    fontFamily: AuthFonts.regular,
    fontSize: 14,
    color: AuthColors.placeholder,
    textDecorationLine: "underline",
  },
});
