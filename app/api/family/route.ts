import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { fetchRemoteFamilyData } from "@/lib/supabase/remote-data";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isSupabaseConfigured) return NextResponse.json({ error: "Supabase belum dikonfigurasi", mode: "demo" }, { status: 503 });
  try {
    const client = await createSupabaseServerClient();
    const { data: { user } } = await client.auth.getUser();
    if (!user) return NextResponse.json({ error: "Akses keluarga diperlukan" }, { status: 401 });
    return NextResponse.json(await fetchRemoteFamilyData(client), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Gagal membaca data keluarga" }, { status: 500 });
  }
}

