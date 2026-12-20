import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Alert, Pressable, Text, View } from "react-native";

import { signOutAll, withdraw } from "@/lib/auth";
import { auth } from "@/lib/firebase";
import { styles } from "@/styles/profile";

export default function ProfileScreen() {
  const handleLogout = async () => {
    try {
      await signOutAll();
      router.replace("/login");
    } catch (error) {
      Alert.alert(
        "로그아웃 실패",
        error instanceof Error ? error.message : String(error),
      );
    }
  };

  const handleWithdraw = () => {
    Alert.alert(
      "회원탈퇴",
      "계정과 모든 데이터가 삭제되고 되돌릴 수 없어요. 탈퇴할까요?",
      [
        { text: "취소", style: "cancel" },
        {
          text: "탈퇴",
          style: "destructive",
          onPress: async () => {
            try {
              await withdraw();
              router.replace("/login");
            } catch (error) {
              Alert.alert(
                "탈퇴 실패",
                error instanceof Error ? error.message : String(error),
              );
            }
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <Text style={styles.title}>Profile</Text>
      <Text style={styles.email}>{auth.currentUser?.email}</Text>
      <Pressable style={styles.logout} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>
      <Pressable onPress={handleWithdraw}>
        <Text style={styles.withdrawText}>회원탈퇴</Text>
      </Pressable>
    </View>
  );
}
