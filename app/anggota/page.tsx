"use client";

import { useMemo, useState } from "react";
import { LocateFixed, Search } from "lucide-react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { useFamilyStore } from "@/stores/family-store";
import { deriveGenerations } from "@/lib/family-graph";
import { useFamilySync } from "@/hooks/use-family-sync";

export default function MembersPage() {
  useFamilySync();
  const persons = useFamilyStore((state) => state.persons);
  const familyUnits = useFamilyStore((state) => state.familyUnits);
  const rootFamilyUnitId = useFamilyStore((state) => state.rootFamilyUnitId);
  const simulation = useFamilyStore((state) => state.simulation);
  const selectPerson = useFamilyStore((state) => state.selectPerson);
  const [query, setQuery] = useState("");
  const [generation, setGeneration] = useState("all");
  const [status, setStatus] = useState("all");
  const generationById = useMemo(() => deriveGenerations({ persons, familyUnits, rootFamilyUnitId, simulation }), [familyUnits, persons, rootFamilyUnitId, simulation]);
  const filtered = useMemo(() => persons.filter((person) => (person.fullName.toLocaleLowerCase().includes(query.toLocaleLowerCase()) || Boolean(person.nickname?.toLocaleLowerCase().includes(query.toLocaleLowerCase()))) && (generation === "all" || String(generationById.get(person.id) ?? 1) === generation) && (status === "all" || (status === "alive" ? person.isAlive : !person.isAlive))).sort((a, b) => a.fullName.localeCompare(b.fullName)), [persons, query, generation, generationById, status]);
  const generations = Array.from(new Set(Array.from(generationById.values()))).sort((a, b) => a - b);
  return <><SiteHeader active="members" /><main className="page-wrap"><div className="page-heading"><div><span className="eyebrow">Direktori keluarga</span><h1 className="serif">Semua anggota</h1><p>Temukan anggota keluarga berdasarkan nama, generasi, dan status. Pilih nama untuk membuka detail di peta silsilah.</p></div><span className="demo-badge">{filtered.length} hasil</span></div><div className="directory-toolbar"><div className="toolbar-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari nama..." /></div><select className="select-control" value={generation} onChange={(event) => setGeneration(event.target.value)}><option value="all">Semua generasi</option>{generations.map((item) => <option key={item} value={item}>Generasi {item}</option>)}</select><select className="select-control" value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">Semua status</option><option value="alive">Masih hidup</option><option value="dead">Telah wafat</option></select></div><div className="member-grid">{filtered.map((person) => { const initials = person.fullName.split(/\s+/).slice(0, 2).map((part) => part[0]).join(""); return <Link className="member-tile" key={person.id} href="/silsilah" onClick={() => selectPerson(person.id)}><div className="person-avatar">{initials}</div><div className="member-meta"><strong>{person.fullName}</strong><span>Generasi {generationById.get(person.id) ?? 1} Â· {person.isAlive ? "Hidup" : "Wafat"}</span></div><LocateFixed size={15} color="var(--gold)" /></Link>; })}</div>{filtered.length === 0 && <div className="content-card" style={{ padding: 30, color: "var(--warm-grey)" }}>Tidak ada anggota yang cocok dengan pencarian.</div>}<div style={{ marginTop: 28 }}><Link href="/silsilah" className="button-primary">Buka peta silsilah</Link></div></main></>;
}

