"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { generateDemoData, normalizeName } from "@/lib/demo-data";
import { getPersonGeneration } from "@/lib/family-graph";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { FamilyData, FamilyUnit, Person } from "@/types/family";

type FamilyStore = FamilyData & {
  selectedPersonId?: string;
  lastAction?: string;
  activityLogs: { id: string; action: string; entity?: string; createdAt: string }[];
  syncStatus: "demo" | "loading" | "remote" | "error";
  remoteError?: string;
  selectPerson: (personId?: string) => void;
  updatePerson: (personId: string, patch: Partial<Person>) => void;
  removePhoto: (personId: string) => void;
  addSpouse: (personId: string, person: Omit<Person, "id" | "generation" | "simulation">) => string | null;
  addChild: (personId: string, person: Omit<Person, "id" | "generation" | "simulation">) => string | null;
  deletePerson: (personId: string) => void;
  resetDemo: () => void;
  hydrateRemote: (data: FamilyData) => void;
  setSyncError: (message: string) => void;
  moveChild: (childId: string, targetFamilyUnitId: string) => boolean;
};

const createPerson = (person: Omit<Person, "id" | "generation" | "simulation">, generation: number, count: number): Person => ({ ...person, id: `local-person-${Date.now()}-${count}`, generation, simulation: true });
const serverStorage = { getItem: () => null, setItem: () => undefined, removeItem: () => undefined };

function remoteMutation(set: (partial: Partial<FamilyStore>) => void, kind: "add_spouse" | "add_child" | "update" | "delete" | "move_child", payload: Record<string, unknown>, previous: FamilyData & { selectedPersonId?: string; activityLogs: FamilyStore["activityLogs"] }) {
  if (!isSupabaseConfigured) return;
  void fetch("/api/family/mutation", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind, ...payload }) }).then(async (response) => {
    const body = await response.json() as FamilyData & { error?: string };
    if (!response.ok) throw new Error(body.error ?? "Sinkronisasi gagal");
    set({ ...body, syncStatus: "remote", remoteError: undefined });
  }).catch((error: unknown) => set({ ...previous, syncStatus: "error", remoteError: error instanceof Error ? error.message : "Sinkronisasi gagal" }));
}

export const useFamilyStore = create<FamilyStore>()(persist((set, get) => ({
  ...generateDemoData(),
  activityLogs: [],
  syncStatus: isSupabaseConfigured ? "loading" : "demo",
  selectPerson: (personId) => set({ selectedPersonId: personId }),
  updatePerson: (personId, patch) => {
    const state = get();
    if (patch.fullName && state.persons.some((person) => person.id !== personId && normalizeName(person.fullName) === normalizeName(patch.fullName!))) return;
    const previous = { persons: state.persons, familyUnits: state.familyUnits, rootFamilyUnitId: state.rootFamilyUnitId, simulation: state.simulation, selectedPersonId: state.selectedPersonId, activityLogs: state.activityLogs };
    set({ persons: state.persons.map((person) => person.id === personId ? { ...person, ...patch } : person), lastAction: `Profil ${personId} diperbarui`, activityLogs: [{ id: crypto.randomUUID(), action: "Profil anggota diperbarui", entity: personId, createdAt: new Date().toISOString() }, ...state.activityLogs].slice(0, 100) });
    remoteMutation(set, "update", { personId, patch }, previous);
  },
  removePhoto: (personId) => {
    const state = get();
    const previous = { persons: state.persons, familyUnits: state.familyUnits, rootFamilyUnitId: state.rootFamilyUnitId, simulation: state.simulation, selectedPersonId: state.selectedPersonId, activityLogs: state.activityLogs };
    set({ persons: state.persons.map((person) => person.id === personId ? { ...person, avatarUrl: undefined } : person), lastAction: `Foto ${personId} dihapus`, activityLogs: [{ id: crypto.randomUUID(), action: "Foto profil dihapus", entity: personId, createdAt: new Date().toISOString() }, ...state.activityLogs].slice(0, 100) });
    remoteMutation(set, "update", { personId, patch: { avatarUrl: null } }, previous);
  },
  addSpouse: (personId, input) => {
    const state = get();
    const person = state.persons.find((item) => item.id === personId); if (!person) return null;
    if (!input.fullName.trim() || state.persons.some((item) => normalizeName(item.fullName) === normalizeName(input.fullName))) return null;
    const generation = getPersonGeneration(state, personId);
    const nextPerson = createPerson(input, generation, state.persons.length);
    const nextUnit: FamilyUnit = { id: `local-family-${Date.now()}`, partnerIds: [personId, nextPerson.id], childIds: [], generation };
    set({ persons: [...state.persons, nextPerson], familyUnits: [...state.familyUnits, nextUnit], selectedPersonId: nextPerson.id, lastAction: "Pasangan baru ditambahkan", activityLogs: [{ id: crypto.randomUUID(), action: "Pasangan baru ditambahkan", entity: nextPerson.id, createdAt: new Date().toISOString() }, ...state.activityLogs].slice(0, 100) });
    remoteMutation(set, "add_spouse", { personId, member: input }, { ...state, selectedPersonId: nextPerson.id });
    return nextPerson.id;
  },
  addChild: (personId, input) => {
    const state = get();
    const unit = state.familyUnits.find((item) => item.partnerIds.includes(personId) && item.partnerIds.length === 2);
    if (!unit) return null;
    if (!input.fullName.trim() || state.persons.some((item) => normalizeName(item.fullName) === normalizeName(input.fullName))) return null;
    const generation = getPersonGeneration(state, personId);
    const nextPerson = createPerson(input, generation + 1, state.persons.length);
    set({ persons: [...state.persons, nextPerson], familyUnits: state.familyUnits.map((item) => item.id === unit.id ? { ...item, childIds: [...item.childIds, nextPerson.id] } : item), selectedPersonId: nextPerson.id, lastAction: "Anak baru ditambahkan", activityLogs: [{ id: crypto.randomUUID(), action: "Anak baru ditambahkan", entity: nextPerson.id, createdAt: new Date().toISOString() }, ...state.activityLogs].slice(0, 100) });
    remoteMutation(set, "add_child", { personId, member: input }, { ...state, selectedPersonId: nextPerson.id });
    return nextPerson.id;
  },
  deletePerson: (personId) => set((state) => {
    const nextUnits = state.familyUnits.map((unit) => ({ ...unit, partnerIds: unit.partnerIds.filter((id) => id !== personId), childIds: unit.childIds.filter((id) => id !== personId) })).filter((unit) => unit.partnerIds.length > 0);
    const nextState = { persons: state.persons.filter((person) => person.id !== personId), familyUnits: nextUnits, selectedPersonId: state.selectedPersonId === personId ? undefined : state.selectedPersonId, lastAction: "Anggota dihapus secara permanen", activityLogs: [{ id: crypto.randomUUID(), action: "Anggota dihapus secara permanen", entity: personId, createdAt: new Date().toISOString() }, ...state.activityLogs].slice(0, 100) };
    remoteMutation(set, "delete", { personId }, { ...state });
    return nextState;
  }),
  moveChild: (childId, targetFamilyUnitId) => {
    const state = get();
    const target = state.familyUnits.find((unit) => unit.id === targetFamilyUnitId && unit.partnerIds.length === 2);
    if (!target || target.partnerIds.includes(childId)) return false;
    const previous = { ...state };
    const nextUnits = state.familyUnits.map((unit) => ({ ...unit, childIds: unit.id === targetFamilyUnitId ? Array.from(new Set([...unit.childIds, childId])) : unit.childIds.filter((id) => id !== childId) }));
    set({ familyUnits: nextUnits, lastAction: "Hubungan orang tua diperbarui", activityLogs: [{ id: crypto.randomUUID(), action: "Hubungan orang tua diperbarui", entity: childId, createdAt: new Date().toISOString() }, ...state.activityLogs].slice(0, 100) });
    remoteMutation(set, "move_child", { childId, familyUnitId: targetFamilyUnitId }, previous);
    return true;
  },
  resetDemo: () => set((state) => ({ ...generateDemoData(), selectedPersonId: undefined, lastAction: "Data simulasi dipulihkan", syncStatus: "demo", activityLogs: [{ id: crypto.randomUUID(), action: "Data simulasi dipulihkan", createdAt: new Date().toISOString() }, ...state.activityLogs].slice(0, 100) })),
  hydrateRemote: (data) => set((state) => ({ ...data, syncStatus: "remote", remoteError: undefined, activityLogs: state.activityLogs })),
  setSyncError: (message) => set({ syncStatus: "error", remoteError: message }),
}), { name: "trah-prawirodiharjo-demo-v2", storage: createJSONStorage(() => typeof window === "undefined" ? serverStorage : window.localStorage), partialize: (state) => ({ persons: state.persons, familyUnits: state.familyUnits, rootFamilyUnitId: state.rootFamilyUnitId, simulation: true, activityLogs: state.activityLogs }), merge: (persisted, current) => {
  const stored = persisted as Partial<FamilyStore>;
  return {
    ...current,
    ...stored,
    persons: Array.isArray(stored.persons) ? stored.persons : current.persons,
    familyUnits: Array.isArray(stored.familyUnits) ? stored.familyUnits : current.familyUnits,
    activityLogs: Array.isArray(stored.activityLogs) ? stored.activityLogs : current.activityLogs,
    rootFamilyUnitId: typeof stored.rootFamilyUnitId === "string" ? stored.rootFamilyUnitId : current.rootFamilyUnitId,
  };
} }));

