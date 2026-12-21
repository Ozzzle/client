import { auth } from "@/lib/firebase";
import { FirebaseError } from "firebase/app";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";

export async function signInGoogle(): Promise<boolean> {
  try {
    await signInWithPopup(auth, new GoogleAuthProvider());
    return true;
  } catch (error) {
    if (
      error instanceof FirebaseError &&
      (error.code === "auth/popup-closed-by-user" ||
        error.code === "auth/cancelled-popup-request")
    ) {
      return false;
    }
    throw error;
  }
}

export async function signOutGoogle(): Promise<void> {
  // Firebase manages the browser session; shared auth code performs sign-out.
}
