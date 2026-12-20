import { Stack } from "expo-router";
import { SignupProvider } from "@/components/auth/signup-context";

export default function SignupLayout() {
  return (
    <SignupProvider>
      <Stack screenOptions={{ headerShown: false, animation: "none" }} />
    </SignupProvider>
  );
}
