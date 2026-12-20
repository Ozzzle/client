import { createContext, type ReactNode, useContext, useState } from "react";
import { Animated } from "react-native";

import type { SignupData } from "@/lib/auth";

const initialData: SignupData = {
  email: "",
  username: "",
  password: "",
  userType: null,
  stay: null,
  name: "",
  area: "",
  bio: "",
};

type SignupContextValue = {
  data: SignupData;
  update: (patch: Partial<SignupData>) => void;
  progress: Animated.Value;
};

const SignupContext = createContext<SignupContextValue | null>(null);

export function SignupProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(initialData);
  const [progress] = useState(() => new Animated.Value(0));
  const update = (patch: Partial<SignupData>) =>
    setData((prev) => ({ ...prev, ...patch }));

  return (
    <SignupContext.Provider value={{ data, update, progress }}>
      {children}
    </SignupContext.Provider>
  );
}

export function useSignup() {
  const value = useContext(SignupContext);
  if (!value) throw new Error("SignupProvider 안에서만 쓸 수 있어요");
  return value;
}
