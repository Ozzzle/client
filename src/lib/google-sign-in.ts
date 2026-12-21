import { auth } from "@/lib/firebase";
import {
  GoogleSignin,
  isSuccessResponse,
} from "@react-native-google-signin/google-signin";
import { GoogleAuthProvider, signInWithCredential } from "firebase/auth";

GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
});

export async function signInGoogle(): Promise<boolean> {
  await GoogleSignin.hasPlayServices();
  const response = await GoogleSignin.signIn();
  if (!isSuccessResponse(response)) return false;

  const { idToken } = response.data;
  if (!idToken) throw new Error("구글 토큰을 받지 못했어요");
  await signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
  return true;
}

export async function signOutGoogle(): Promise<void> {
  await GoogleSignin.signOut().catch(() => {});
}
