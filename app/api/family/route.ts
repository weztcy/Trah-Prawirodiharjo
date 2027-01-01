import { NextResponse } from "next/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, supabaseServiceRoleKey } from "@/lib/supabase/env";
import { fetchRemoteFamilyData } from "@/lib/supabase/remote-data";

export const dynamic = "force-dynamic";

function describeFamilyFetchError(error: unknown) {
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object" && "message" in error && typeof error.message === "string") return error.message;
  return "Gagal membaca data keluarga";
}

export async function GET() {
  if (!isSupabaseConfigured || !supabaseServiceRoleKey) return NextResponse.json({ error: "Supabase server belum dikonfigurasi." }, { status: 503 });
  try {
    const client = createSupabaseServiceRoleClient();
    return NextResponse.json(await fetchRemoteFamilyData(client), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Family data fetch failed", error);
    return NextResponse.json({ error: describeFamilyFetchError(error) }, { status: 500 });
  }
}
