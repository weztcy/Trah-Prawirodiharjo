"use client";

import { useCallback, useEffect } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useFamilyStore } from "@/stores/family-store";
import type { FamilyData } from "@/types/family";

export function useFamilySync() {
  const hydrateRemote = useFamilyStore((state) => state.hydrateRemote);
  const setError = useFamilyStore((state) => state.setSyncError);
  const load = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    const response = await fetch("/api/family", { cache: "no-store" });
    if (!response.ok) {
      const body = await response.json().catch(() => ({})) as { error?: string };
      throw new Error(body.error ?? "Gagal memuat silsilah dari Supabase");
    }
    hydrateRemote(await response.json() as FamilyData);
  }, [hydrateRemote]);
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    void load().catch((error: unknown) => setError(error instanceof Error ? error.message : "Sinkronisasi gagal"));
    const supabase = createSupabaseBrowserClient();
    const channel = supabase.channel("family-tree-sync").on("postgres_changes", { event: "*", schema: "public", table: "family_members" }, () => void load()).on("postgres_changes", { event: "*", schema: "public", table: "family_units" }, () => void load()).on("postgres_changes", { event: "*", schema: "public", table: "family_unit_partners" }, () => void load()).on("postgres_changes", { event: "*", schema: "public", table: "family_unit_children" }, () => void load()).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [load, setError]);
}

