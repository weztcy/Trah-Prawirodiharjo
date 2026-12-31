import type { FamilyData, FamilyUnit, Gender, Person } from "@/types/family";

const maleGiven = ["Bagus", "Bima", "Cakra", "Damar", "Eko", "Fajar", "Gilang", "Haryo", "Jatmika", "Kresna", "Laras", "Mahesa", "Nanda", "Panji", "Raka", "Satrio", "Teguh", "Wahyu", "Yudho", "Arga", "Bayu", "Dipta", "Galih", "Jaka", "Kirana", "Lukman", "Manggala", "Nugraha", "Pradipta", "Rangga"];
const femaleGiven = ["Anindya", "Ayu", "Citra", "Dewi", "Elok", "Fitri", "Gendis", "Hana", "Intan", "Jihan", "Kartika", "Lestari", "Mentari", "Nirmala", "Padmi", "Raras", "Sekar", "Tania", "Utari", "Widuri", "Ambar", "Bening", "Cahaya", "Dian", "Endah", "Galuh", "Kirana", "Niken", "Puspa", "Ratih"];
const middle = ["Adiningrat", "Baskara", "Cendana", "Dhananjaya", "Kusuma", "Mahardika", "Nirmala", "Pranawa", "Sembada", "Wicaksana", "Wening", "Yudhistira"];
const surnames = ["Wicaksono", "Kusumawardana", "Suryanata", "Jayengrat", "Manggala", "Sasongko", "Nugroho", "Cahyono", "Purnama", "Sutrisna", "Wibisana", "Haryanto", "Pranoto", "Wardhana", "Sembiring", "Kertanegara", "Sudarma", "Wiratama", "Adinata", "Sukmaja"];
export function createSeededRandom(seed: number) {
  let state = seed >>> 0;
  return () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; };
}

const avatar = (seed: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="60" fill="#dfe6d9"/><text x="60" y="73" text-anchor="middle" font-family="Georgia,serif" font-size="42" font-weight="600" fill="#173d32">${seed.trim().charAt(0).toUpperCase()}</text></svg>`)}`;

function uniqueName(index: number, gender: Gender, used: Set<string>) {
  const pool = gender === "Perempuan" ? femaleGiven : maleGiven;
  let attempt = index;
  while (true) {
    const first = pool[attempt % pool.length];
    const mid = middle[Math.floor(attempt / pool.length) % middle.length];
    const surname = surnames[Math.floor(attempt / (pool.length * middle.length)) % surnames.length];
    const name = `${first} ${mid} ${surname}`;
    const normalized = name.normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase();
    if (!used.has(normalized)) { used.add(normalized); return name; }
    attempt += 1;
  }
}

export function normalizeName(value: string) {
  return value.normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase();
}

export function validateDemoData(data: FamilyData) {
  const names = data.persons.map((person) => normalizeName(person.fullName));
  if (new Set(names).size !== names.length) throw new Error("Seed demo gagal: full_name harus unik setelah normalisasi.");
  const nicknames = data.persons.map((person) => person.nickname).filter((nickname): nickname is string => Boolean(nickname)).map(normalizeName);
  if (new Set(nicknames).size !== nicknames.length) throw new Error("Seed demo gagal: nickname harus unik setelah normalisasi.");
  if (data.persons.some((person) => /(?:^|[\s-])\(?\d+\)?$/.test(person.fullName))) throw new Error("Seed demo gagal: suffix penomoran tidak diperbolehkan pada nama dummy.");
  const root = data.familyUnits.find((unit) => unit.id === data.rootFamilyUnitId);
  if (!root || root.partnerIds.length !== 2 || root.childIds.length !== 9) throw new Error("Seed demo gagal: root wajib memiliki satu pasangan dan tepat sembilan anak.");
  const illegalSurname = data.persons.some((person) => person.generation > 1 && normalizeName(person.fullName).endsWith(" prawirodiharjo"));
  if (illegalSurname) throw new Error("Seed demo gagal: nama Prawirodiharjo hanya boleh pada pasangan generasi pertama.");
  return true;
}

export function generateDemoData(): FamilyData {
  const persons: Person[] = [];
  const familyUnits: FamilyUnit[] = [];
  const usedNames = new Set<string>();
  const seededRandom = createSeededRandom(20251231);
  let personCounter = 0;
  let unitCounter = 0;
  const addPerson = (person: Omit<Person, "id" | "simulation">) => {
    const id = `person-${++personCounter}`;
    persons.push({ ...person, id, simulation: true });
    return id;
  };
  const addGeneratedPerson = (generation: number, gender: Gender, birthYear: number) => { const month = String(1 + Math.floor(seededRandom() * 12)).padStart(2, "0"); const day = String(1 + Math.floor(seededRandom() * 27)).padStart(2, "0"); return addPerson({ fullName: uniqueName(personCounter + generation * 7, gender, usedNames), gender, generation, birthDate: `${birthYear}-${month}-${day}`, isAlive: true, avatarUrl: avatar(`${personCounter}-${generation}`) }); };
  const rootFather = addPerson({ fullName: "Raden Mas Prawirodiharjo", gender: "Laki-laki", generation: 1, birthDate: "1930-04-17", isAlive: false, deathDate: "2001-08-21", avatarUrl: avatar("Raden Mas Prawirodiharjo") });
  const rootMother = addPerson({ fullName: "Rr. Siti Prawirodiharjo", gender: "Perempuan", generation: 1, birthDate: "1934-11-03", isAlive: false, deathDate: "2010-02-12", avatarUrl: avatar("Rr. Siti Prawirodiharjo") });
  const rootUnitId = `family-${++unitCounter}`;
  const rootUnit: FamilyUnit = { id: rootUnitId, partnerIds: [rootFather, rootMother], childIds: [], generation: 1 };
  familyUnits.push(rootUnit);

  const gen2Ids: string[] = [];
  for (let i = 0; i < 9; i += 1) {
    const gender: Gender = i % 2 === 0 ? "Laki-laki" : "Perempuan";
    const id = addGeneratedPerson(2, gender, 1955 + (i % 5));
    gen2Ids.push(id); rootUnit.childIds.push(id);
  }

  const connectCouple = (personId: string, partnerId: string, generation: number, childIds: string[] = []) => {
    const unit: FamilyUnit = { id: `family-${++unitCounter}`, partnerIds: [personId, partnerId], childIds, generation };
    familyUnits.push(unit); return unit;
  };

  const gen3Ids: string[] = [];
  const gen3Counts = [4, 2, 3, 1, 2, 3, 4, 2, 3];
  gen2Ids.forEach((personId, index) => {
    const spouseGender: Gender = persons.find((person) => person.id === personId)?.gender === "Perempuan" ? "Laki-laki" : "Perempuan";
    const spouse = addGeneratedPerson(2, spouseGender, 1957 + (index % 6));
    const unit = connectCouple(personId, spouse, 2);
    for (let childIndex = 0; childIndex < gen3Counts[index]; childIndex += 1) {
      const childGender: Gender = (index + childIndex) % 2 === 0 ? "Laki-laki" : "Perempuan";
      const child = addGeneratedPerson(3, childGender, 1980 + ((index + childIndex) % 8));
      unit.childIds.push(child); gen3Ids.push(child);
    }
  });

  const gen4Ids: string[] = [];
  gen3Ids.forEach((personId, index) => {
    const spouseGender: Gender = persons.find((person) => person.id === personId)?.gender === "Perempuan" ? "Laki-laki" : "Perempuan";
    const spouse = addGeneratedPerson(3, spouseGender, 1981 + (index % 8));
    const unit = connectCouple(personId, spouse, 3);
    const childCount = index % 7 === 0 ? 0 : (index % 4) + 1;
    for (let childIndex = 0; childIndex < childCount; childIndex += 1) {
      const childGender: Gender = (index + childIndex) % 2 === 0 ? "Laki-laki" : "Perempuan";
      const child = addGeneratedPerson(4, childGender, 2006 + ((index + childIndex) % 7));
      unit.childIds.push(child); gen4Ids.push(child);
    }
  });

  gen4Ids.forEach((personId, index) => {
    const spouseGender: Gender = persons.find((person) => person.id === personId)?.gender === "Perempuan" ? "Laki-laki" : "Perempuan";
    const spouse = addGeneratedPerson(4, spouseGender, 2007 + (index % 7));
    const unit = connectCouple(personId, spouse, 4);
    if (index % 5 !== 0) {
      const childGender: Gender = index % 2 === 0 ? "Laki-laki" : "Perempuan";
      const child = addGeneratedPerson(5, childGender, 2027);
      unit.childIds.push(child);
    }
  });
  const data: FamilyData = { persons, familyUnits, rootFamilyUnitId: rootUnitId, simulation: true };
  validateDemoData(data);
  return data;
}

