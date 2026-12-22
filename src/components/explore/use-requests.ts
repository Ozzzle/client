import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { auth } from "@/lib/firebase";
import { loadRequests } from "@/lib/requests";

type Data = Awaited<ReturnType<typeof loadRequests>>;
const empty: Data = { sent: [], hosted: [], inbox: [] };

export function useRequests() {
  const [data, setData] = useState(empty);
  const [uid, setUid] = useState<string | null>();
  const [phase, setPhase] = useState<"loading" | "ready" | "error">("loading");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ key: string; text: string }>();
  const session = useRef({ version: 0, locked: false });

  const refresh = useCallback(async () => {
    const state = session.current;
    if (!auth.currentUser || state.locked) return;
    const version = ++state.version;
    try {
      const rows = await loadRequests();
      if (state.version !== version) return;
      setData(rows);
      setPhase("ready");
    } catch {
      if (state.version === version) setPhase("error");
    }
  }, []);

  useEffect(() => {
    const state = session.current;
    const stop = auth.onAuthStateChanged(user => {
      state.version++;
      state.locked = false;
      setBusy(false);
      setNotice(undefined);
      setData(empty);
      setUid(user?.uid ?? null);
      setPhase(user ? "loading" : "ready");
      if (user) void refresh();
    });
    return () => { state.version++; stop(); };
  }, [refresh]);

  async function perform(key: string, operation: () => Promise<string>) {
    const state = session.current;
    if (!uid || auth.currentUser?.uid !== uid || state.locked || phase !== "ready") return false;
    const version = ++state.version;
    state.locked = true;
    setBusy(true);
    setNotice(undefined);
    let success = false;
    try {
      const result = await operation();
      if (version !== state.version) return false;
      success = true;
      setNotice({ key, text: result });
    } catch {
      if (version !== state.version) return false;
      setNotice({ key, text: "Couldn’t confirm the change. Check the latest status before retrying." });
    }
    state.locked = false;
    setPhase("loading");
    await refresh();
    if (auth.currentUser?.uid !== uid) return false;
    setBusy(false);
    return success;
  }
  return { ...data, uid, phase, busy, notice, refresh, perform };
}
export type Requests = ReturnType<typeof useRequests>;

export function useRefreshRequests({ refresh, uid }: Requests, enabled = true) {
  useFocusEffect(useCallback(() => {
    if (!uid || !enabled) return;
    void refresh();
    const timer = setInterval(refresh, 30000);
    return () => clearInterval(timer);
  }, [uid, enabled, refresh]));
}
