"use client";

import { SiteHeader } from "@/components/layout/site-header";
import { FamilyTreeCanvas } from "@/components/family-tree/family-tree-canvas";
import { useFamilyStore } from "@/stores/family-store";

export default function SilsilahPage() {
  const count = useFamilyStore((state) => state.persons.length);
  return <><SiteHeader active="tree" /><main className="page-wrap"><div className="page-heading"><div><span className="eyebrow">Peta keluarga</span><h1 className="serif">Silsilah keluarga</h1><p>Jelajahi hubungan keluarga lintas generasi. Klik kartu anggota untuk melihat detail dan memperbarui data secara langsung.</p></div><span className="demo-badge">â— Mode demo lokal Â· {count} anggota</span></div><FamilyTreeCanvas /></main></>;
}

