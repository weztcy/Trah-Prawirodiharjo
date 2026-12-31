import { beforeEach, describe, expect, it } from "vitest";
import { useFamilyStore } from "../stores/family-store";
import { generateDemoData } from "../lib/demo-data";

describe("family editing rules", () => {
  beforeEach(() => useFamilyStore.getState().hydrateRemote(generateDemoData()));

  it("adds a child to the same family unit from either partner card", () => {
    const state = useFamilyStore.getState();
    const root = state.familyUnits.find((unit) => unit.id === state.rootFamilyUnitId)!;
    const childFromFirst = state.addChild(root.partnerIds[0], { fullName: "Anak Baru Pertama", gender: "Laki-laki", isAlive: true });
    expect(childFromFirst).toBeTruthy();
    const childFromSecond = useFamilyStore.getState().addChild(root.partnerIds[1], { fullName: "Anak Baru Kedua", gender: "Perempuan", isAlive: true });
    expect(childFromSecond).toBeTruthy();
    const updatedRoot = useFamilyStore.getState().familyUnits.find((unit) => unit.id === state.rootFamilyUnitId)!;
    expect(updatedRoot.childIds).toContain(childFromFirst);
    expect(updatedRoot.childIds).toContain(childFromSecond);
  });

  it("rejects adding a child from a person without a complete partner unit", () => {
    const state = useFamilyStore.getState();
    const leaf = state.persons.find((person) => !state.familyUnits.some((unit) => unit.partnerIds.includes(person.id) && unit.partnerIds.length === 2))!;
    expect(state.addChild(leaf.id, { fullName: "Tidak Valid", gender: "Tidak disebutkan", isAlive: true })).toBeNull();
  });

  it("keeps the remaining spouse and removes only the deleted identity", () => {
    const state = useFamilyStore.getState();
    const root = state.familyUnits.find((unit) => unit.id === state.rootFamilyUnitId)!;
    state.deletePerson(root.partnerIds[0]);
    const next = useFamilyStore.getState();
    expect(next.persons.some((person) => person.id === root.partnerIds[0])).toBe(false);
    const remainingUnit = next.familyUnits.find((unit) => unit.id === state.rootFamilyUnitId)!;
    expect(remainingUnit.partnerIds).toEqual([root.partnerIds[1]]);
    expect(next.familyUnits.every((unit) => unit.partnerIds.every((id) => next.persons.some((person) => person.id === id)))).toBe(true);
  });

  it("moves a child to one complete target family unit", () => {
    const state = useFamilyStore.getState();
    const root = state.familyUnits.find((unit) => unit.id === state.rootFamilyUnitId)!;
    const childId = root.childIds[0];
    const target = state.familyUnits.find((unit) => unit.id !== root.id && unit.partnerIds.length === 2 && !unit.partnerIds.includes(childId))!;
    expect(state.moveChild(childId, target.id)).toBe(true);
    const next = useFamilyStore.getState();
    expect(next.familyUnits.find((unit) => unit.id === root.id)?.childIds).not.toContain(childId);
    expect(next.familyUnits.find((unit) => unit.id === target.id)?.childIds).toContain(childId);
    expect(next.familyUnits.filter((unit) => unit.childIds.includes(childId))).toHaveLength(1);
  });
});
