import { router } from "expo-router";
import { useState } from "react";
import { showAuthError } from "@/lib/show-auth-error";
import { Pressable, Text, View } from "react-native";

import { AccountScreen } from "@/components/auth/account-screen";
import { AuthInput } from "@/components/auth/auth-input";
import {
  resolveNextRoute,
  signInWithEmail,
  signInWithGoogle,
} from "@/lib/auth";
import { styles } from "@/styles/login";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    try {
      await signInWithEmail(email.trim(), password);
      router.replace(await resolveNextRoute());
    } catch (error) {
      showAuthError(
        "로그인 실패",
        error instanceof Error ? error.message : String(error),
      );
    }
  };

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
      buttonTitle="Login"
      onSubmit={handleLogin}
      googleLabel="Sign in"
      onGooglePress={handleGoogle}
      question="Don’t have an account?"
      linkLabel="Sign up"
      onLinkPress={() => router.push("/signup")}
    >
      <View style={styles.fields}>
        <View style={styles.inputs}>
          <AuthInput
            icon={require("@/assets/images/auth/mail.svg")}
            placeholder="Email or Phone"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <AuthInput
            icon={require("@/assets/images/auth/lock.svg")}
            placeholder="Password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
        </View>
        {/* TODO: 비밀번호 찾기*/}
        <Pressable style={styles.forgot}>
          <Text style={styles.forgotText}>Forgot Password?</Text>
        </Pressable>
      </View>
    </AccountScreen>
  );
}
