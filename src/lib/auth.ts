import { deleteAccount, fetchMe, saveProfile } from "@/lib/api";
import { auth } from "@/lib/firebase";
import {
  GoogleSignin,
  isSuccessResponse,
} from "@react-native-google-signin/google-signin";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithCredential,
  signInWithEmailAndPassword,
} from "firebase/auth";

export type SignupData = {
  email: string;
  username: string;
  password: string;
  userType: "local" | "tourist" | null;
  stay: "under30" | "over30" | null;
  name: string;
  area: string;
  bio: string;
};

GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
});

// 로그인 후 어디로 갈지
export async function resolveNextRoute() {
  const result = await fetchMe();
  if (typeof result.needsProfile !== "boolean") {
    throw new Error("서버가 아직 업데이트되지 않았어요 (needsProfile 없음)");
  }
  return result.needsProfile ? "/signup/type" : "/home";
}

export async function signInWithEmail(email: string, password: string) {
  await signInWithEmailAndPassword(auth, email, password);
}

// 구글 계정 선택 -> Firebase 로그인. 취소하면 null
export async function signInWithGoogle() {
  await GoogleSignin.hasPlayServices();
  const response = await GoogleSignin.signIn();
  if (!isSuccessResponse(response)) return null;

  const { idToken } = response.data;
  if (!idToken) throw new Error("구글 토큰을 받지 못했어요");
  await signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
  return resolveNextRoute();
}

// 회원가입 마지막 단계: (이메일 가입이면 계정 생성 ->) 서버에 프로필 저장
export async function signUp(data: SignupData) {
  if (!auth.currentUser) {
    await createUserWithEmailAndPassword(
      auth,
      data.email.trim(),
      data.password,
    );
  }
  await fetchMe(); // 서버에 유저 생성
  await saveProfile({
    type: data.userType === "local" ? "LOCAL" : "TOURIST",
    stayType:
      data.stay === "under30"
        ? "SHORT"
        : data.stay === "over30"
          ? "LONG"
          : null,
    name: data.name,
    bio: data.bio || null,
  });
}

// 로그아웃
export async function signOutAll() {
  await GoogleSignin.signOut().catch(() => {});
  await auth.signOut();
}

// 회원탈퇴
export async function withdraw() {
  await deleteAccount();
  await signOutAll();
}
