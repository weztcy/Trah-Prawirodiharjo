'use client';

import { SiteHeader } from '@/components/layout/site-header';
import { FamilyTreeCanvas } from '@/components/family-tree/family-tree-canvas';

export default function SilsilahPage() {
  return <><SiteHeader active="tree" /><main className="page-wrap tree-page"><div className="page-heading"><div><span className="eyebrow">Peta keluarga publik</span><h1 className="serif">Silsilah keluarga</h1><p>Jelajahi hubungan keluarga lintas generasi. Peta dapat dibaca tanpa login, sementara perubahan data membutuhkan password editor keluarga.</p></div><div className="tree-heritage-mark" aria-label="Trah Prawirodiharjo" /></div><FamilyTreeCanvas /></main></>;
}
