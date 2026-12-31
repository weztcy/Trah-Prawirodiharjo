"use client";

import { useEffect } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function useFamilyRealtime(onChange: () => void) {
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const supabase = createSupabaseBrowserClient();
    const channel = supabase.channel("family-tree-realtime").on("postgres_changes", { event: "*", schema: "public", table: "family_members" }, onChange).on("postgres_changes", { event: "*", schema: "public", table: "family_units" }, onChange).on("postgres_changes", { event: "*", schema: "public", table: "family_unit_children" }, onChange).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [onChange]);
}

