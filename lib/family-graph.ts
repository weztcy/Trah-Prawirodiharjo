import type { FamilyData, FamilyUnit } from "@/types/family";

/** Computes generation from the root family unit and relationship edges. */
export function deriveGenerations(data: Partial<FamilyData> = {}): Map<string, number> {
  const result = new Map<string, number>();
  const persons = Array.isArray(data?.persons) ? data.persons : [];
  const familyUnits = Array.isArray(data?.familyUnits) ? data.familyUnits : [];
  const unitById = new Map(familyUnits.map((unit) => [unit.id, unit]));
  const unitsByPartner = new Map<string, FamilyUnit[]>();
  familyUnits.forEach((unit) => unit.partnerIds.forEach((personId) => unitsByPartner.set(personId, [...(unitsByPartner.get(personId) ?? []), unit])));
  const queue: { unitId: string; generation: number }[] = data.rootFamilyUnitId ? [{ unitId: data.rootFamilyUnitId, generation: 1 }] : [];
  const visitedUnits = new Set<string>();
  while (queue.length) {
    const current = queue.shift();
    if (!current) break;
    const unit = unitById.get(current.unitId);
    if (!unit || visitedUnits.has(unit.id)) continue;
    visitedUnits.add(unit.id);
    unit.partnerIds.forEach((personId) => result.set(personId, Math.min(result.get(personId) ?? current.generation, current.generation)));
    unit.childIds.forEach((childId) => {
      const childGeneration = current.generation + 1;
      result.set(childId, Math.min(result.get(childId) ?? childGeneration, childGeneration));
      (unitsByPartner.get(childId) ?? []).forEach((nestedUnit) => queue.push({ unitId: nestedUnit.id, generation: childGeneration }));
    });
  }
  const maximum = Math.max(1, ...result.values());
  persons.forEach((person) => { if (!result.has(person.id)) result.set(person.id, person.generation || maximum + 1); });
  return result;
}

export function getPersonGeneration(data: FamilyData, personId: string) {
  return deriveGenerations(data).get(personId) ?? 1;
}

export function getUnitGeneration(data: FamilyData, unit: FamilyUnit) {
  const generations = deriveGenerations(data);
  return unit.partnerIds.map((personId) => generations.get(personId)).find((value): value is number => Boolean(value)) ?? unit.generation ?? 1;
}

