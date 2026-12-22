import { deleteAccount, fetchCities, fetchMe, saveProfile } from "@/lib/api";
import { auth } from "@/lib/firebase";
import { signInGoogle, signOutGoogle } from "@/lib/google-sign-in";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";

export type SignupData = {
  email: string;
  password: string;
  userType: "local" | "tourist" | null;
  stay: "under30" | "over30" | null;
  name: string;
  area: string;
  bio: string;
};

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
  if (!(await signInGoogle())) return null;
  return resolveNextRoute();
}

// 회원가입 마지막 단계: (이메일 가입이면 계정 생성 ->) 서버에 프로필 저장
export async function signUp(data: SignupData) {
  if (!data.userType || (data.userType === "tourist" && !data.stay))
    throw new Error("Select your profile type and length of stay.");
  const city = (await fetchCities()).find(c => c.name === data.area.split(" (")[0]);
  if (!city) throw new Error("Select a supported area.");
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
    regionId: city.id,
    stayType: data.userType === "local" ? null :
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
  await signOutGoogle();
  await auth.signOut();
}

// 회원탈퇴
export async function withdraw() {
  await deleteAccount();
  await signOutAll();
}
