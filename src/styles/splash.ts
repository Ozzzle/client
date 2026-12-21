import { StyleSheet } from "react-native";

import { AuthColors } from "@/constants/auth-theme";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AuthColors.primary,
  },
  logo: {
    width: 232,
    height: 58,
  },
});
