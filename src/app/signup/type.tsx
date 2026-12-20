import { router } from "expo-router";
import { View } from "react-native";
import { OptionCard } from "@/components/auth/option-card";
import { useSignup } from "@/components/auth/signup-context";
import { StepScreen } from "@/components/auth/step-screen";
import { styles } from "@/styles/signup-type";

export default function SignupTypeScreen() {
  const { data, update } = useSignup();

  return (
    <StepScreen
      step={0}
      title="Who are you?"
      buttonTitle="Next"
      disabled={data.userType === null}
      // 현지인은 체류 기간 질문 건너뜀
      onPress={() =>
        router.push(
          data.userType === "local" ? "/signup/profile" : "/signup/stay",
        )
      }
    >
      <View style={styles.options}>
        <OptionCard
          icon={require("@/assets/images/auth/home.svg")}
          title="Local"
          description="I live in Australia"
          selected={data.userType === "local"}
          onPress={() => update({ userType: "local", stay: null })}
        />
        <OptionCard
          icon={require("@/assets/images/auth/airplane.svg")}
          title="Tourist"
          description="I'm traveling in Australia"
          selected={data.userType === "tourist"}
          onPress={() => update({ userType: "tourist" })}
        />
      </View>
    </StepScreen>
  );
}
