import { StyleSheet } from "react-native";
import { AuthColors } from "@/constants/auth-theme";
export const h = StyleSheet.create({
  circle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F5F6F8",
  },
  title: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 18,
    lineHeight: 26,
    letterSpacing: -0.5,
    color: "#18283E",
  },
  filled: { backgroundColor: AuthColors.primary },
  heading: { marginHorizontal: 20, marginBottom: 12 },
  lead: { fontSize: 15, fontFamily: "InterMedium", color: "#20334C" },
  dim: {
    flex: 1,
    backgroundColor: "rgba(16,32,52,.34)",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  dialog: {
    backgroundColor: "white",
    borderRadius: 26,
    width: "100%",
    maxWidth: 368,
    maxHeight: "100%",
    overflow: "hidden",
  },
  cross: { color: "#23344B", fontSize: 24, lineHeight: 28 },
  month: {
    flex: 1,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: "#F3F6FA",
  },
});
