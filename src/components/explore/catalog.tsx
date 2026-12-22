import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { fetchCatalog } from "@/lib/catalog";
import { s } from "@/styles/explore";
import type { Quest } from "./december";

type Result = { key: string; quests: Quest[]; failed: boolean };

export function useCatalog(id?: string) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result>();
  const key = (id ?? "all") + ":" + attempt;
  useEffect(() => {
    if (id?.startsWith("hosted-")) return;
    const controller = new AbortController();
    let current = true;
    const timer = setTimeout(() => controller.abort(), 15000);
    fetchCatalog(id, controller.signal)
      .then(quests => {
        if (current) setResult({ key, quests, failed: false });
      })
      .catch(() => {
        if (current) setResult({ key, quests: [], failed: true });
      })
      .finally(() => clearTimeout(timer));
    return () => {
      current = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [id, key]);
  const data = result?.key === key ? result : undefined;
  return {
    quests: data?.quests ?? [],
    loading: !data && !id?.startsWith("hosted-"),
    failed: !!data?.failed,
    retry: () => setAttempt(n => n + 1),
  };
}

export function CatalogStatus({ catalog, detail = false }: {
  catalog: ReturnType<typeof useCatalog>;
  detail?: boolean;
}) {
  if (catalog.quests.length) return null;
  return (
    <View style={{ alignItems: "center", padding: 20, gap: 10 }}>
      <Text accessibilityLiveRegion="polite" style={s.muted}>
        {catalog.loading ? "Loading…" : detail ? "Quest unavailable" :
          catalog.failed ? "Couldn’t load quests." : "No quests available yet."}
      </Text>
      {!catalog.loading && (
        <Pressable accessibilityRole="button" style={s.chip} onPress={catalog.retry}>
          <Text style={s.body}>{catalog.failed ? "Try again" : "Refresh"}</Text>
        </Pressable>
      )}
    </View>
  );
}
