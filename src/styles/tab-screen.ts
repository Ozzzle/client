import { StyleSheet } from "react-native";

import { AuthColors, AuthFonts } from "@/constants/auth-theme";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AuthColors.background,
  },
  title: {
    fontFamily: AuthFonts.regular,
    fontSize: 16,
    color: AuthColors.text,
  },
});
