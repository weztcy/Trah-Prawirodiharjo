import type { SupabaseClient } from "@supabase/supabase-js";
import type { Person } from "@/types/family";

export async function listFamilyMembers(client: SupabaseClient) {
  const { data, error } = await client.from("family_members").select("*").order("full_name");
  if (error) throw error;
  return data;
}

export async function createFamilyMember(client: SupabaseClient, input: Omit<Person, "id" | "generation" | "simulation">) {
  const { data, error } = await client.from("family_members").insert({ full_name: input.fullName, nickname: input.nickname, gender: input.gender, birth_date: input.birthDate, birth_place: input.birthPlace, death_date: input.deathDate, is_alive: input.isAlive, residence: input.residence, occupation: input.occupation, biography: input.biography, avatar_path: input.avatarUrl }).select().single();
  if (error) throw error;
  return data;
}

export async function updateFamilyMember(client: SupabaseClient, id: string, input: Partial<Person>) {
  const { data, error } = await client.from("family_members").update({ full_name: input.fullName, nickname: input.nickname, gender: input.gender, birth_date: input.birthDate, birth_place: input.birthPlace, death_date: input.deathDate, is_alive: input.isAlive, residence: input.residence, occupation: input.occupation, biography: input.biography, avatar_path: input.avatarUrl }).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteFamilyMember(client: SupabaseClient, id: string) {
  const { error } = await client.rpc("delete_family_member", { member_id: id });
  if (error) throw error;
}

export async function uploadFamilyPhoto(client: SupabaseClient, memberId: string, file: File) {
  const path = `${memberId}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
  const { error } = await client.storage.from("family-photos").upload(path, file, { upsert: false, contentType: file.type });
  if (error) throw error;
  const { error: updateError } = await client.from("family_members").update({ avatar_path: path }).eq("id", memberId);
  if (updateError) throw updateError;
  return path;
}

