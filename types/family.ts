export type Gender = "Laki-laki" | "Perempuan" | "Tidak disebutkan";

export type Person = {
  id: string;
  fullName: string;
  nickname?: string;
  gender: Gender;
  generation: number;
  birthDate?: string;
  birthPlace?: string;
  deathDate?: string;
  isAlive: boolean;
  residence?: string;
  occupation?: string;
  biography?: string;
  avatarUrl?: string;
  simulation?: boolean;
};

export type FamilyUnit = {
  id: string;
  partnerIds: string[];
  childIds: string[];
  generation: number;
};

export type FamilyData = {
  persons: Person[];
  familyUnits: FamilyUnit[];
  rootFamilyUnitId: string;
  simulation: boolean;
};

export type LayoutConfig = {
  nodeWidth: number;
  nodeHeight: number;
  spouseGap: number;
  siblingGap: number;
  familyGap: number;
  generationGap: number;
};

export const defaultLayoutConfig: LayoutConfig = {
  nodeWidth: 144,
  nodeHeight: 156,
  spouseGap: 28,
  siblingGap: 48,
  familyGap: 96,
  generationGap: 120,
};

