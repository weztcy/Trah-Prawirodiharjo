import { generateDemoData, validateDemoData } from "../lib/demo-data";
import { createClient } from "@supabase/supabase-js";
import "dotenv/config";

const data = generateDemoData();
validateDemoData(data);
const generations = Math.max(...data.persons.map((person) => person.generation));
console.log(JSON.stringify({ simulation: true, persons: data.persons.length, familyUnits: data.familyUnits.length, generations, rootChildren: data.familyUnits.find((unit) => unit.id === data.rootFamilyUnitId)?.childIds.length }, null, 2));

async function runSupabaseSeed() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    console.log("Seed data tervalidasi. Supabase belum dikonfigurasi, jadi tidak ada insert database yang dilakukan.");
    return;
  }

  const client = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const replaceDemo = process.argv.includes("--replace-demo");
  if (!replaceDemo) console.log("Mode aman aktif. Tambahkan --replace-demo hanya jika ingin menghapus seed simulasi lama sebelum insert.");
  if (replaceDemo) {
    const { data: oldUnits, error: oldUnitsError } = await client.from("family_units").select("id").eq("is_simulation", true);
    if (oldUnitsError) throw oldUnitsError;
    const oldUnitIds = (oldUnits ?? []).map((unit) => unit.id);
    if (oldUnitIds.length) {
      const { error: oldRootsError } = await client.from("family_roots").delete().in("root_family_unit_id", oldUnitIds);
      if (oldRootsError) throw oldRootsError;
      const { error: oldSettingsError } = await client.from("tree_settings").delete().in("root_family_unit_id", oldUnitIds);
      if (oldSettingsError) throw oldSettingsError;
      const { error: oldUnitsDeleteError } = await client.from("family_units").delete().in("id", oldUnitIds);
      if (oldUnitsDeleteError) throw oldUnitsDeleteError;
    }
    const { error } = await client.from("family_members").delete().eq("is_simulation", true);
    if (error) throw error;
  }
  const { data: insertedPeople, error: peopleError } = await client.from("family_members").insert(data.persons.map((person) => ({ full_name: person.fullName, gender: person.gender, birth_date: person.birthDate, death_date: person.deathDate, is_alive: person.isAlive, avatar_path: person.avatarUrl, is_simulation: true }))).select("id,full_name");
  if (peopleError || !insertedPeople) throw peopleError ?? new Error("Gagal memasukkan anggota simulasi.");
  const insertedIdByName = new Map(insertedPeople.map((person) => [person.full_name, person.id]));
  const idMap = new Map(data.persons.map((person) => [person.id, insertedIdByName.get(person.fullName)]));
  const { data: insertedUnits, error: unitError } = await client.from("family_units").insert(data.familyUnits.map((unit) => ({ generation: unit.generation, is_simulation: true }))).select("id");
  if (unitError || !insertedUnits) throw unitError ?? new Error("Gagal memasukkan family unit simulasi.");
  const partnerRows = data.familyUnits.flatMap((unit, index) => unit.partnerIds.map((personId, order) => ({ family_unit_id: insertedUnits[index].id, member_id: idMap.get(personId), partner_order: order }))).filter((row) => row.member_id);
  const childRows = data.familyUnits.flatMap((unit, index) => unit.childIds.map((personId) => ({ family_unit_id: insertedUnits[index].id, member_id: idMap.get(personId) }))).filter((row) => row.member_id);
  const { error: partnerError } = await client.from("family_unit_partners").insert(partnerRows);
  if (partnerError) throw partnerError;
  const { error: childError } = await client.from("family_unit_children").insert(childRows);
  if (childError) throw childError;
  const rootUnit = insertedUnits[data.familyUnits.findIndex((unit) => unit.id === data.rootFamilyUnitId)];
  const { error: rootError } = await client.from("family_roots").insert({ root_family_unit_id: rootUnit.id, description: "Seed simulasi Trah Prawirodiharjo" });
  if (rootError) throw rootError;
  const { error: settingsError } = await client.from("tree_settings").insert({ family_name: "Trah Prawirodiharjo", root_family_unit_id: rootUnit.id, description: "Data simulasi lima generasi" });
  if (settingsError) throw settingsError;
  console.log(`Seed Supabase selesai: ${insertedPeople.length} anggota, ${insertedUnits.length} family unit.`);
}

runSupabaseSeed().catch((error) => { console.error(error); process.exitCode = 1; });

