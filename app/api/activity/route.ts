import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isSupabaseConfigured) return NextResponse.json({ error: "Supabase belum dikonfigurasi", mode: "demo" }, { status: 503 });
  try {
    const client = await createSupabaseServerClient();
    const { data: { user } } = await client.auth.getUser();
    if (!user) return NextResponse.json({ error: "Akses keluarga diperlukan" }, { status: 401 });
    const { data, error } = await client.from("activity_logs").select("id,action_type,entity_type,entity_id,created_at,new_data").order("created_at", { ascending: false }).limit(100);
    if (error) throw error;
    return NextResponse.json(data ?? [], { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Gagal membaca riwayat" }, { status: 500 });
  }
}

