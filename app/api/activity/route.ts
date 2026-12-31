import { NextResponse } from "next/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/server";
import { hasEditorSession } from "@/lib/edit-auth";
import { isSupabaseConfigured, supabaseServiceRoleKey } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isSupabaseConfigured || !supabaseServiceRoleKey) return NextResponse.json({ error: "Supabase server belum dikonfigurasi." }, { status: 503 });
  if (!await hasEditorSession()) return NextResponse.json({ error: "Password editor diperlukan" }, { status: 401 });
  try {
    const client = createSupabaseServiceRoleClient();
    const { data, error } = await client.from("activity_logs").select("id,action_type,entity_type,entity_id,created_at,new_data").order("created_at", { ascending: false }).limit(100);
    if (error) throw error;
    return NextResponse.json(data ?? [], { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Gagal membaca riwayat" }, { status: 500 });
  }
}
