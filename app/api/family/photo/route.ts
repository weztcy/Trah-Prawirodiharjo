import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isSupabaseConfigured) return NextResponse.json({ error: "Supabase belum dikonfigurasi" }, { status: 503 });
  try {
    const client = await createSupabaseServerClient();
    const { data: { user } } = await client.auth.getUser();
    if (!user) return NextResponse.json({ error: "Akses keluarga diperlukan" }, { status: 401 });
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

