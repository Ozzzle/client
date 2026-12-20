import { router } from "expo-router";
import { View } from "react-native";
import { OptionCard } from "@/components/auth/option-card";
import { useSignup } from "@/components/auth/signup-context";
import { StepScreen } from "@/components/auth/step-screen";
import { styles } from "@/styles/signup-stay";

export default function SignupStayScreen() {
  const { data, update } = useSignup();

  return (
    <StepScreen
      step={1}
      title={"How long are you\nstaying in Australia?"}
      buttonTitle="Next"
      disabled={data.stay === null}
      onPress={() => router.push("/signup/profile")}
    >
      <View style={styles.options}>
        <OptionCard
          title="Under 30 days"
          description="Short-term tourist"
          selected={data.stay === "under30"}
          onPress={() => update({ stay: "under30" })}
        />
        <OptionCard
          title="30 days or more"
          description="Long-term tourist"
          selected={data.stay === "over30"}
          onPress={() => update({ stay: "over30" })}
        />
      </View>
    </StepScreen>
  );
}
