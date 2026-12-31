import { describe, expect, it } from "vitest";
import { generateDemoData, normalizeName, validateDemoData } from "../lib/demo-data";
import { assertLayoutInvariants, layoutFamilyTree } from "../lib/layout-engine";
import { deriveGenerations } from "../lib/family-graph";

describe("demo family structure", () => {
  it("creates five generations with a nine-child root", () => {
    const data = generateDemoData();
    expect(validateDemoData(data)).toBe(true);
    const root = data.familyUnits.find((unit) => unit.id === data.rootFamilyUnitId);
    expect(root?.partnerIds).toHaveLength(2);
    expect(root?.childIds).toHaveLength(9);
    expect(Math.max(...data.persons.map((person) => person.generation))).toBe(5);
  });
  it("keeps normalized names unique and surname rules intact", () => {
    const data = generateDemoData();
    const names = data.persons.map((person) => normalizeName(person.fullName));
    expect(new Set(names).size).toBe(names.length);
    expect(data.persons.filter((person) => person.generation > 1 && normalizeName(person.fullName).endsWith(" prawirodiharjo"))).toHaveLength(0);
  });
});

describe("recursive family-unit layout", () => {
  it("renders one person node per identity and exactly one parent edge per child", () => {
    const data = generateDemoData();
    const result = layoutFamilyTree(data);
    expect(assertLayoutInvariants(data, result)).toBe(true);
    expect(result.nodes.filter((node) => node.type === "person")).toHaveLength(data.persons.length);
  });
  it("is deterministic for the same structure", () => {
    const first = layoutFamilyTree(generateDemoData());
    const second = layoutFamilyTree(generateDemoData());
    expect(first.nodes.map((node) => [node.id, node.position])).toEqual(second.nodes.map((node) => [node.id, node.position]));
  });
  it("derives generation from ancestry when stored fields are stale", () => {
    const data = generateDemoData();
    const stale = { ...data, persons: data.persons.map((person) => ({ ...person, generation: 99 })), familyUnits: data.familyUnits.map((unit) => ({ ...unit, generation: 99 })) };
    const generations = deriveGenerations(stale);
    expect(generations.get(stale.familyUnits[0].partnerIds[0])).toBe(1);
    expect(Math.max(...generations.values())).toBe(5);
    const result = layoutFamilyTree(stale);
    expect(result.nodes.find((node) => node.id === stale.familyUnits[0].partnerIds[0])?.data).toMatchObject({ generation: 1 });
  });
  it("keeps each family unit's rail local to its direct children", () => {
    const data = generateDemoData();
    const result = layoutFamilyTree(data);
    const railEdges = result.edges.filter((edge) => edge.data?.kind === "parent" && edge.data.drawRail);
    expect(railEdges).toHaveLength(data.familyUnits.filter((unit) => unit.childIds.length > 0).length);
    railEdges.forEach((edge) => expect(edge.data?.railEnd).toBeGreaterThanOrEqual(edge.data?.railStart ?? 0));
  });
  it("supports multiple family units for one person without duplicating the identity node", () => {
    const data = generateDemoData();
    const personId = data.familyUnits[1].partnerIds[0];
    data.persons.push({ id: "multi-spouse", fullName: "Multi Spouse", gender: "Perempuan", generation: 2, isAlive: true });
    data.persons.push({ id: "multi-child", fullName: "Multi Child", gender: "Laki-laki", generation: 3, isAlive: true });
    data.familyUnits.push({ id: "multi-unit", partnerIds: [personId, "multi-spouse"], childIds: ["multi-child"], generation: 2 });
    const result = layoutFamilyTree(data);
    expect(assertLayoutInvariants(data, result)).toBe(true);
    expect(result.nodes.filter((node) => node.id === personId)).toHaveLength(1);
    expect(result.edges.filter((edge) => edge.target === "multi-child")).toHaveLength(1);
  });
  it("lays out a disconnected family unit instead of dropping its relationship edges", () => {
    const data = generateDemoData();
    data.persons.push({ id: "orphan-parent", fullName: "Orphan Parent", gender: "Laki-laki", generation: 1, isAlive: true });
    data.persons.push({ id: "orphan-spouse", fullName: "Orphan Spouse", gender: "Perempuan", generation: 1, isAlive: true });
    data.persons.push({ id: "orphan-child", fullName: "Orphan Child", gender: "Laki-laki", generation: 2, isAlive: true });
    data.familyUnits.push({ id: "orphan-unit", partnerIds: ["orphan-parent", "orphan-spouse"], childIds: ["orphan-child"], generation: 1 });
    const result = layoutFamilyTree(data);
    expect(result.edges.some((edge) => edge.target === "orphan-child")).toBe(true);
    expect(assertLayoutInvariants(data, result)).toBe(true);
  });
});

