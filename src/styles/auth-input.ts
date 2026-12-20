import { StyleSheet } from "react-native";

import { AuthColors, AuthFonts } from "@/constants/auth-theme";

export const styles = StyleSheet.create({
  box: {
    height: 53,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: AuthColors.border,
    borderRadius: 16,
  },
  icon: { width: 24, height: 24 },
  input: {
    flex: 1,
    height: "100%",
    padding: 0,
    fontFamily: AuthFonts.regular,
    fontSize: 18,
    color: AuthColors.text,
  },
});
