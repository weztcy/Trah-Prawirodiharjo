import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { fetchRemoteFamilyData } from "@/lib/supabase/remote-data";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isSupabaseConfigured) return NextResponse.json({ error: "Supabase belum dikonfigurasi", mode: "demo" }, { status: 503 });
  try {
    const client = await createSupabaseServerClient();
    const { data: { user } } = await client.auth.getUser();
    if (!user) return NextResponse.json({ error: "Akses keluarga diperlukan" }, { status: 401 });
    const body = await request.json() as { kind: "add_spouse" | "add_child" | "update" | "delete" | "move_child"; personId?: string; childId?: string; familyUnitId?: string; member?: Record<string, unknown>; patch?: Record<string, unknown> };
    if (body.kind === "add_spouse" && body.personId && body.member) {
      const { error } = await client.rpc("create_family_unit_with_partner", { p_person_id: body.personId, p_full_name: String(body.member.fullName ?? ""), p_gender: String(body.member.gender ?? "Tidak disebutkan"), p_birth_date: body.member.birthDate || null, p_birth_place: body.member.birthPlace || null, p_occupation: body.member.occupation || null, p_avatar_path: body.member.avatarUrl || null });
      if (error) throw error;
    } else if (body.kind === "add_child" && body.personId && body.member) {
      const { error } = await client.rpc("create_family_child", { p_parent_person_id: body.personId, p_full_name: String(body.member.fullName ?? ""), p_gender: String(body.member.gender ?? "Tidak disebutkan"), p_birth_date: body.member.birthDate || null, p_birth_place: body.member.birthPlace || null, p_occupation: body.member.occupation || null, p_avatar_path: body.member.avatarUrl || null });
      if (error) throw error;
    } else if (body.kind === "update" && body.personId && body.patch) {
      const memberUpdate: Record<string, unknown> = { full_name: body.patch.fullName, nickname: body.patch.nickname, gender: body.patch.gender, birth_date: body.patch.birthDate, birth_place: body.patch.birthPlace, occupation: body.patch.occupation };
      if (Object.prototype.hasOwnProperty.call(body.patch, "avatarUrl")) memberUpdate.avatar_path = body.patch.avatarUrl ?? null;
      const { error } = await client.from("family_members").update(memberUpdate).eq("id", body.personId);
      if (error) throw error;
      const { error: activityError } = await client.from("activity_logs").insert({ actor_id: user.id, action_type: "member_updated", entity_type: "family_member", entity_id: body.personId, new_data: body.patch });
      if (activityError) throw activityError;
    } else if (body.kind === "delete" && body.personId) {
      const { error } = await client.rpc("delete_family_member", { member_id: body.personId });
      if (error) throw error;
    } else if (body.kind === "move_child" && body.childId && body.familyUnitId) {
      const { error } = await client.rpc("move_family_child", { p_child_id: body.childId, p_target_family_unit_id: body.familyUnitId });
      if (error) throw error;
    } else {
      return NextResponse.json({ error: "Mutasi keluarga tidak valid" }, { status: 400 });
    }
    return NextResponse.json(await fetchRemoteFamilyData(client), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Mutasi gagal" }, { status: 500 });
  }
}

