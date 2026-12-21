import { StyleSheet } from "react-native";

import { AuthColors } from "@/constants/auth-theme";

const barHeight = 72;
export const tabBottom = (inset: number) => Math.max(64, inset + 16);
export const tabClearance = (inset: number) => tabBottom(inset) + barHeight + 12;

export const styles = StyleSheet.create({
  area: {
    paddingHorizontal: 20,
    position: "absolute",
    left: 0,
    right: 0,
    zIndex: 1,
    backgroundColor: "transparent",
  },
  bar: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    height: barHeight,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
    userSelect: "none",
    borderRadius: 999,
    backgroundColor: AuthColors.white,
    boxShadow: "0px 0px 10px rgba(255, 124, 10, 0.1)",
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
    fontFamily: "PoppinsMedium",
    fontSize: 13,
    lineHeight: 19.5,
    letterSpacing: -0.13,
    color: "#7B7F6F",
  },
  activeLabel: { color: AuthColors.primary },
});
