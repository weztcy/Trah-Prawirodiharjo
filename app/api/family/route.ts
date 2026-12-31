import { NextResponse } from "next/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, supabaseServiceRoleKey } from "@/lib/supabase/env";
import { fetchRemoteFamilyData } from "@/lib/supabase/remote-data";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isSupabaseConfigured || !supabaseServiceRoleKey) return NextResponse.json({ error: "Supabase server belum dikonfigurasi." }, { status: 503 });
  try {
    const client = createSupabaseServiceRoleClient();
    return NextResponse.json(await fetchRemoteFamilyData(client), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Gagal membaca data keluarga" }, { status: 500 });
  }
}
