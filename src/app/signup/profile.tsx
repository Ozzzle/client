import { useState } from "react";
import { router } from "expo-router";
import { showAuthError } from "@/lib/show-auth-error";
import { View } from "react-native";
import { AreaDropdown } from "@/components/auth/area-dropdown";
import { BioInput } from "@/components/auth/bio-input";
import { ProfileInput } from "@/components/auth/profile-input";
import { useSignup } from "@/components/auth/signup-context";
import { StepScreen } from "@/components/auth/step-screen";
import { signUp } from "@/lib/auth";
import { styles } from "@/styles/signup-profile";

export default function SignupProfileScreen() {
  const { data, update } = useSignup();

  const [saving, setSaving] = useState(false);

  const handleStart = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await signUp(data);
      router.dismissTo("/login");
      router.replace("/home");
    } catch (error) {
      showAuthError(
        "회원가입 실패",
        error instanceof Error ? error.message : String(error),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <StepScreen
      step={2}
      title={"Tell us\nabout yourself"}
      buttonTitle={saving ? "Saving…" : "Start"}
      disabled={saving || !data.name.trim() || !data.area}
      onPress={handleStart}
    >
      <View style={styles.fields}>
        <ProfileInput
          placeholder="Name"
          value={data.name}
          onChangeText={(name) => update({ name })}
        />
        <AreaDropdown value={data.area} onChange={(area) => update({ area })} />
        <BioInput value={data.bio} onChangeText={(bio) => update({ bio })} />
      </View>
    </StepScreen>
  );
}
