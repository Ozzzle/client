import { router } from "expo-router";
import { showAuthError } from "@/lib/show-auth-error";
import { View } from "react-native";
import { AccountScreen } from "@/components/auth/account-screen";
import { AuthInput } from "@/components/auth/auth-input";
import { useSignup } from "@/components/auth/signup-context";
import { signInWithGoogle } from "@/lib/auth";
import { styles } from "@/styles/signup-account";

export default function SignupAccountScreen() {
  const { data, update } = useSignup();

  const handleGoogle = async () => {
    try {
      const next = await signInWithGoogle();
      if (next) router.replace(next);
    } catch (error) {
      showAuthError(
        "구글 로그인 실패",
        error instanceof Error ? error.message : String(error),
      );
    }
  };

  return (
    <AccountScreen
      buttonTitle="Sign up"
      onSubmit={() => router.push("/signup/type")}
      googleLabel="Sign up"
      onGooglePress={handleGoogle}
      question="Already have a Account?"
      linkLabel="Login"
      onLinkPress={() => router.back()}
    >
      <View style={styles.inputs}>
        <AuthInput
          icon={require("@/assets/images/auth/mail.svg")}
          placeholder="Email or Phone"
          keyboardType="email-address"
          value={data.email}
          onChangeText={(email) => update({ email })}
        />
        <AuthInput
          icon={require("@/assets/images/auth/person.svg")}
          placeholder="Username"
          value={data.username}
          onChangeText={(username) => update({ username })}
        />
        <AuthInput
          icon={require("@/assets/images/auth/lock.svg")}
          placeholder="Password"
          secureTextEntry
          value={data.password}
          onChangeText={(password) => update({ password })}
        />
      </View>
    </AccountScreen>
  );
}
