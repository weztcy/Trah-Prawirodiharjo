import type { SupabaseClient } from "@supabase/supabase-js";
import type { FamilyData, FamilyUnit, Gender, Person } from "@/types/family";
import { deriveGenerations } from "@/lib/family-graph";

export async function fetchRemoteFamilyData(client: SupabaseClient): Promise<FamilyData> {
  const [{ data: memberRows, error: memberError }, { data: unitRows, error: unitError }, { data: partnerRows, error: partnerError }, { data: childRows, error: childError }, { data: rootRows, error: rootError }] = await Promise.all([
    client.from("family_members").select("*").order("full_name"),
    client.from("family_units").select("*").order("generation"),
    client.from("family_unit_partners").select("family_unit_id,member_id,partner_order").order("partner_order"),
    client.from("family_unit_children").select("family_unit_id,member_id"),
    client.from("family_roots").select("root_family_unit_id").limit(1),
  ]);
  if (memberError) throw memberError;
  if (unitError) throw unitError;
  if (partnerError) throw partnerError;
  if (childError) throw childError;
  const avatarPaths = (memberRows ?? []).map((row) => row.avatar_path).filter((path): path is string => Boolean(path) && !path.startsWith("http") && !path.startsWith("data:"));
  const signedAvatarUrls = new Map<string, string>();
  if (avatarPaths.length) {
    const { data: signedRows } = await client.storage.from("family-photos").createSignedUrls(avatarPaths, 3600);
    (signedRows ?? []).forEach((row) => { if (row.signedUrl && row.path) signedAvatarUrls.set(row.path, row.signedUrl); });
  }
  if (rootError) throw rootError;
  const familyUnits: FamilyUnit[] = (unitRows ?? []).map((unit) => ({ id: unit.id, generation: unit.generation ?? 1, partnerIds: (partnerRows ?? []).filter((row) => row.family_unit_id === unit.id).sort((a, b) => a.partner_order - b.partner_order).map((row) => row.member_id), childIds: (childRows ?? []).filter((row) => row.family_unit_id === unit.id).map((row) => row.member_id) }));
  const provisionalPersons: Person[] = (memberRows ?? []).map((row) => ({ id: row.id, fullName: row.full_name, nickname: row.nickname ?? undefined, gender: (row.gender ?? "Tidak disebutkan") as Gender, generation: 1, birthDate: row.birth_date ?? undefined, birthPlace: row.birth_place ?? undefined, deathDate: row.death_date ?? undefined, isAlive: row.is_alive, residence: row.residence ?? undefined, occupation: row.occupation ?? undefined, biography: row.biography ?? undefined, avatarUrl: row.avatar_path?.startsWith("http") || row.avatar_path?.startsWith("data:") ? row.avatar_path : row.avatar_path ? signedAvatarUrls.get(row.avatar_path) : undefined, simulation: row.is_simulation ?? false }));
  const rootFamilyUnitId = rootRows?.[0]?.root_family_unit_id ?? familyUnits[0]?.id ?? "";
  const data: FamilyData = { persons: provisionalPersons, familyUnits, rootFamilyUnitId, simulation: provisionalPersons.every((person) => person.simulation) };
  const generations = deriveGenerations(data);
  return { ...data, persons: provisionalPersons.map((person) => ({ ...person, generation: generations.get(person.id) ?? 1 })) };
}

