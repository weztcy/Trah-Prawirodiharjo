'use client';
/* eslint-disable @next/next/no-img-element */

import { useMemo, useState } from 'react';
import { LocateFixed, Search } from 'lucide-react';
import Link from 'next/link';
import { SiteHeader } from '@/components/layout/site-header';
import { useFamilyStore } from '@/stores/family-store';
import { deriveGenerations } from '@/lib/family-graph';
import { useFamilySync } from '@/hooks/use-family-sync';
import { getPersonAvatarUrl } from '@/lib/profile-assets';

export default function MembersPage() {
  useFamilySync();
  const persons = useFamilyStore((state) => state.persons);
  const familyUnits = useFamilyStore((state) => state.familyUnits);
  const rootFamilyUnitId = useFamilyStore((state) => state.rootFamilyUnitId);
  const simulation = useFamilyStore((state) => state.simulation);
  const selectPerson = useFamilyStore((state) => state.selectPerson);
  const [query, setQuery] = useState('');
  const [generation, setGeneration] = useState('all');
  const [status, setStatus] = useState('all');
  const generationById = useMemo(() => deriveGenerations({ persons, familyUnits, rootFamilyUnitId, simulation }), [familyUnits, persons, rootFamilyUnitId, simulation]);
  const filtered = useMemo(() => persons.filter((person) => (person.fullName.toLocaleLowerCase().includes(query.toLocaleLowerCase()) || Boolean(person.nickname?.toLocaleLowerCase().includes(query.toLocaleLowerCase()))) && (generation === 'all' || String(generationById.get(person.id) ?? 1) === generation) && (status === 'all' || (status === 'alive' ? person.isAlive : !person.isAlive))).sort((a, b) => a.fullName.localeCompare(b.fullName)), [persons, query, generation, generationById, status]);
  const generations = Array.from(new Set(Array.from(generationById.values()))).sort((a, b) => a - b);

  return <><SiteHeader active="members" /><main className="page-wrap premium-page"><div className="page-heading premium-heading"><div><span className="eyebrow">Direktori keluarga</span><h1 className="serif">Semua anggota</h1><p>Ruang untuk mengenali nama, generasi, dan cerita yang membentuk Trah Prawirodiharjo.</p></div><div className="heading-stat"><strong>{String(filtered.length).padStart(2, '0')}</strong><span>anggota terlihat</span></div></div><section className="directory-panel"><div className="directory-panel-head"><div><span className="eyebrow">Penyaring arsip</span><h2 className="serif">Temukan satu nama.</h2></div></div><div className="directory-toolbar"><div className="toolbar-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari nama atau panggilan..." aria-label="Cari anggota" /></div><select className="select-control" value={generation} onChange={(event) => setGeneration(event.target.value)}><option value="all">Semua generasi</option>{generations.map((item) => <option key={item} value={item}>Generasi {item}</option>)}</select><select className="select-control" value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">Semua status</option><option value="alive">Masih hidup</option><option value="dead">Telah wafat</option></select></div><div className="member-grid">{filtered.map((person, index) => { const initials = person.fullName.split(/\s+/).slice(0, 2).map((part) => part[0]).join(''); const avatarUrl = getPersonAvatarUrl(person); return <Link className="member-tile" key={person.id} href="/silsilah" onClick={() => selectPerson(person.id)}><span className="member-index">{String(index + 1).padStart(2, '0')}</span>{avatarUrl ? <img className="person-photo" src={avatarUrl} alt="" /> : <div className="person-avatar">{initials}</div>}<div className="member-meta"><strong>{person.fullName}</strong><span>Generasi {generationById.get(person.id) ?? 1} · {person.isAlive ? 'Masih hidup' : 'Telah wafat'}</span></div><LocateFixed size={15} color="var(--gold)" /></Link>; })}</div>{filtered.length === 0 && <div className="empty-state">Belum ada anggota keluarga yang tersedia.</div>}<div className="directory-panel-foot"><span>Data dapat diperbarui dari peta silsilah.</span><Link href="/silsilah" className="text-link">Buka peta keluarga <span aria-hidden="true">↗</span></Link></div></section></main></>;
}
