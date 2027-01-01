import { Position, type Edge, type Node } from "@xyflow/react";
import type { FamilyData, FamilyUnit, Gender, LayoutConfig } from "@/types/family";
import { defaultLayoutConfig } from "@/types/family";
import { deriveGenerations } from "@/lib/family-graph";

export type PersonNodeData = { personId: string; fullName: string; nickname?: string; gender: Gender; generation: number; avatarUrl?: string; simulation?: boolean; selected?: boolean };
export type JunctionNodeData = { familyUnitId: string };
export type FamilyEdgeData = { kind: "parent" | "marriage"; railY?: number; railStart?: number; railEnd?: number; drawRail?: boolean; junctionX?: number; junctionY?: number };
export type TreeNode = Node<PersonNodeData | JunctionNodeData>;
export type TreeEdge = Edge<FamilyEdgeData>;
export type LayoutResult = { nodes: TreeNode[]; edges: TreeEdge[]; width: number; height: number };

export function layoutFamilyTree(data: FamilyData, config: LayoutConfig = defaultLayoutConfig): LayoutResult {
  const personById = new Map(data.persons.map((person) => [person.id, person]));
  const generations = deriveGenerations(data);
  const unitById = new Map(data.familyUnits.map((unit) => [unit.id, unit]));
  const unitsByPartner = new Map<string, FamilyUnit[]>();
  data.familyUnits.forEach((unit) => unit.partnerIds.forEach((id) => unitsByPartner.set(id, [...(unitsByPartner.get(id) ?? []), unit])));
  const nodes: TreeNode[] = [];
  const edges: TreeEdge[] = [];
  const positions = new Map<string, { x: number; y: number }>();
  const visitedUnits = new Set<string>();
  const minXByGeneration = new Map<number, number>();
  const maxXByGeneration = new Map<number, number>();
  const gap = config.siblingGap;
  const personWidth = config.nodeWidth;
  const coupleWidth = config.nodeWidth * 2 + config.spouseGap;

  const rememberPerson = (personId: string, x: number, generation: number) => {
    const person = personById.get(personId); if (!person) return;
    const existing = positions.get(personId);
    const next = existing ?? { x, y: (generation - 1) * (config.nodeHeight + config.generationGap) };
    if (!existing) positions.set(personId, next);
    const min = minXByGeneration.get(generation) ?? x;
    const max = maxXByGeneration.get(generation) ?? x + personWidth;
    minXByGeneration.set(generation, Math.min(min, x)); maxXByGeneration.set(generation, Math.max(max, x + personWidth));
  };

  const nestedForChild = (childId: string, parentUnitId: string) => (unitsByPartner.get(childId) ?? []).filter((unit) => unit.id !== parentUnitId && unit.id !== data.rootFamilyUnitId);

  const measureUnit = (unitId: string, stack = new Set<string>()): number => {
    if (stack.has(unitId)) return personWidth;
    const unit = unitById.get(unitId); if (!unit) return personWidth;
    const nextStack = new Set(stack); nextStack.add(unitId);
    if (unit.childIds.length === 0) return unit.partnerIds.length === 2 ? coupleWidth : personWidth;
    const childWidths = unit.childIds.map((childId) => {
      const nestedUnits = nestedForChild(childId, unitId);
      if (!nestedUnits.length) return personWidth;
      return nestedUnits.reduce((sum, nestedUnit, index) => sum + Math.max(coupleWidth, measureUnit(nestedUnit.id, nextStack)) + (index > 0 ? config.familyGap : 0), 0);
    });
    return Math.max(coupleWidth, childWidths.reduce((sum, width) => sum + width, 0) + gap * Math.max(0, childWidths.length - 1));
  };

  const addMarriageEdge = (unit: FamilyUnit, junctionX?: number, junctionY?: number) => {
    if (unit.partnerIds.length < 2) return;
    const [left, right] = unit.partnerIds;
    const edgeData = { kind: "marriage" as const, ...(junctionX === undefined || junctionY === undefined ? {} : { junctionX, junctionY }) };
    edges.push({ id: `marriage-${unit.id}`, source: left, target: right, sourceHandle: "right", targetHandle: "left", type: "marriage", data: edgeData });
  };

  const layoutUnit = (unitId: string, originX: number, generation: number, stack = new Set<string>()): { width: number; centerX: number; junctionId: string } => {
    const unit = unitById.get(unitId); if (!unit || stack.has(unitId)) return { width: personWidth, centerX: originX + personWidth / 2, junctionId: `junction-${unitId}` };
    visitedUnits.add(unitId);
    const nextStack = new Set(stack); nextStack.add(unitId);
    const measured = measureUnit(unitId);
    const childBlocks = unit.childIds.map((childId) => {
      const nested = nestedForChild(childId, unitId);
      const width = nested.length ? nested.reduce((sum, nestedUnit, index) => sum + Math.max(coupleWidth, measureUnit(nestedUnit.id, nextStack)) + (index > 0 ? config.familyGap : 0), 0) : personWidth;
      return { childId, nested, width };
    });
    const childrenWidth = childBlocks.length ? childBlocks.reduce((sum, block) => sum + block.width, 0) + gap * Math.max(0, childBlocks.length - 1) : coupleWidth;
    const width = Math.max(measured, childrenWidth, coupleWidth);
    const childrenStart = originX + (width - childrenWidth) / 2;
    const childPositions: { id: string; x: number }[] = [];
    let cursor = childrenStart;
    childBlocks.forEach((block) => {
      if (block.nested.length) {
        let nestedCursor = cursor;
        block.nested.forEach((nestedUnit) => {
          const nestedResult = layoutUnit(nestedUnit.id, nestedCursor, generation + 1, nextStack);
          nestedCursor += nestedResult.width + config.familyGap;
        });
        const existing = positions.get(block.childId);
        childPositions.push({ id: block.childId, x: existing?.x ?? cursor + (block.width - personWidth) / 2 });
      } else {
        const x = cursor + (block.width - personWidth) / 2;
        rememberPerson(block.childId, x, generation + 1); childPositions.push({ id: block.childId, x });
      }
      cursor += block.width + gap;
    });
    const partnerTotal = unit.partnerIds.length > 1 ? coupleWidth : personWidth;
    const partnerStart = originX + (width - partnerTotal) / 2;
    unit.partnerIds.forEach((personId, index) => rememberPerson(personId, partnerStart + index * (personWidth + config.spouseGap), generation));
    const partnerCenter = partnerStart + partnerTotal / 2;
    const junctionId = `junction-${unit.id}`;
    const junctionY = (generation - 1) * (config.nodeHeight + config.generationGap) + config.nodeHeight + 12;
    const hasChildren = childPositions.length > 0;
    if (hasChildren) {
      nodes.push({ id: junctionId, type: "junction", position: { x: partnerCenter - 4, y: junctionY }, data: { familyUnitId: unit.id }, draggable: false, selectable: false, style: { width: 8, height: 8 } });
    }
    addMarriageEdge(unit, hasChildren ? partnerCenter : undefined, hasChildren ? junctionY : undefined);
    if (hasChildren) {
      const railY = junctionY + 32;
      const start = childPositions[0].x + personWidth / 2;
      const end = childPositions[childPositions.length - 1].x + personWidth / 2;
      childPositions.forEach((child, index) => edges.push({ id: `parent-${unit.id}-${child.id}`, source: junctionId, target: child.id, sourceHandle: "bottom", targetHandle: "top", type: "family", data: { kind: "parent", railY, railStart: start, railEnd: end, drawRail: index === 0 } }));
    }
    return { width, centerX: originX + width / 2, junctionId };
  };

  const root = unitById.get(data.rootFamilyUnitId);
  let nextDisconnectedOrigin = 0;
  if (root) {
    const rootResult = layoutUnit(root.id, 0, 1);
    nextDisconnectedOrigin = rootResult.width + config.familyGap;
  }
  data.familyUnits.filter((unit) => !visitedUnits.has(unit.id)).forEach((unit) => {
    const partnerGeneration = unit.partnerIds.map((personId) => generations.get(personId)).find((value): value is number => Boolean(value)) ?? unit.generation ?? 1;
    const result = layoutUnit(unit.id, nextDisconnectedOrigin, partnerGeneration);
    nextDisconnectedOrigin += result.width + config.familyGap;
  });
  data.persons.forEach((person) => {
    const generation = generations.get(person.id) ?? 1;
    if (!positions.has(person.id)) rememberPerson(person.id, (maxXByGeneration.get(generation) ?? 0) + gap, generation);
  });
  positions.forEach((position, personId) => {
    const person = personById.get(personId); if (!person) return;
    nodes.push({ id: person.id, type: "person", position, data: { personId: person.id, fullName: person.fullName, nickname: person.nickname, gender: person.gender, generation: generations.get(person.id) ?? 1, avatarUrl: person.avatarUrl, simulation: person.simulation }, sourcePosition: Position.Right, targetPosition: Position.Top, style: { width: config.nodeWidth, height: config.nodeHeight } });
  });
  const maxGeneration = Math.max(...generations.values(), 1);
  return { nodes, edges, width: Math.max(...Array.from(maxXByGeneration.values()), 900) + 80, height: maxGeneration * (config.nodeHeight + config.generationGap) + 180 };
}

export function assertLayoutInvariants(data: FamilyData, result: LayoutResult) {
  const personNodes = result.nodes.filter((node) => node.type === "person");
  const ids = new Set(personNodes.map((node) => node.id));
  if (ids.size !== personNodes.length) throw new Error("Duplicate person node in layout");
  const parentEdges = result.edges.filter((edge) => edge.data?.kind === "parent");
  const childParentCount = new Map<string, number>();
  parentEdges.forEach((edge) => childParentCount.set(edge.target, (childParentCount.get(edge.target) ?? 0) + 1));
  data.familyUnits.forEach((unit) => unit.childIds.forEach((childId) => {
    if (!ids.has(childId)) throw new Error(`Missing child node ${childId}`);
    if ((childParentCount.get(childId) ?? 0) !== 1) throw new Error(`Child ${childId} must have exactly one parent edge`);
  }));
  return true;
}
