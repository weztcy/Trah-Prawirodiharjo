import { NextResponse } from "next/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/server";
import { hasEditorSession } from "@/lib/edit-auth";
import { isSupabaseConfigured, supabaseServiceRoleKey } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isSupabaseConfigured || !supabaseServiceRoleKey) return NextResponse.json({ error: "Supabase server belum dikonfigurasi." }, { status: 503 });
  if (!await hasEditorSession()) return NextResponse.json({ error: "Password editor diperlukan" }, { status: 401 });
  try {
    const client = createSupabaseServiceRoleClient();
    const form = await request.formData();
    const memberId = String(form.get("memberId") ?? "");
    const file = form.get("file");
    if (!(file instanceof File) || !memberId) return NextResponse.json({ error: "memberId dan file wajib diisi" }, { status: 400 });
    if (!file.type.startsWith("image/") || file.size > 8 * 1024 * 1024) return NextResponse.json({ error: "Foto harus berupa gambar maksimal 8 MB" }, { status: 400 });
    const path = `${memberId}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
    const { error: uploadError } = await client.storage.from("family-photos").upload(path, file, { contentType: file.type, upsert: false });
    if (uploadError) throw uploadError;
    const { error: updateError } = await client.from("family_members").update({ avatar_path: path }).eq("id", memberId);
    if (updateError) throw updateError;
    const { data: signed } = await client.storage.from("family-photos").createSignedUrl(path, 3600);
    return NextResponse.json({ path, signedUrl: signed?.signedUrl });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Upload foto gagal" }, { status: 500 });
  }
}
