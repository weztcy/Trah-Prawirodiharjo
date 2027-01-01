"use client";
/* eslint-disable @next/next/no-img-element */

import { useMemo } from "react";
import { Edit3, GitBranch, Heart, Plus, Trash2, X, UsersRound } from "lucide-react";
import { motion } from "framer-motion";
import { useFamilyStore } from "@/stores/family-store";
import type { Person } from "@/types/family";
import { getPersonGeneration } from "@/lib/family-graph";
import { getPersonAvatarUrl } from "@/lib/profile-assets";

export function MemberDrawer({ person, onClose, onAddSpouse, onAddChild, onEdit, onEditRelationship, onFocus, canEdit }: { person: Person; canEdit: boolean; onClose: () => void; onAddSpouse: () => void; onAddChild: () => void; onEdit: () => void; onEditRelationship: () => void; onFocus: () => void }) {
  const familyUnits = useFamilyStore((state) => state.familyUnits);
  const persons = useFamilyStore((state) => state.persons);
  const rootFamilyUnitId = useFamilyStore((state) => state.rootFamilyUnitId);
  const simulation = useFamilyStore((state) => state.simulation);
  const deletePerson = useFamilyStore((state) => state.deletePerson);
  const parentUnit = familyUnits.find((unit) => unit.childIds.includes(person.id));
  const ownUnit = familyUnits.find((unit) => unit.partnerIds.includes(person.id) && unit.partnerIds.length === 2);
  const parents = parentUnit?.partnerIds.map((id) => persons.find((item) => item.id === id)?.fullName).filter(Boolean).join(" & ");
  const partners = useMemo(() => familyUnits.filter((unit) => unit.partnerIds.includes(person.id)).flatMap((unit) => unit.partnerIds.filter((id) => id !== person.id).map((id) => persons.find((item) => item.id === id)?.fullName)).filter(Boolean).join(" & "), [familyUnits, person.id, persons]);
  const children = ownUnit?.childIds.map((id) => persons.find((item) => item.id === id)?.fullName).filter(Boolean).join(", ");
  const siblings = parentUnit?.childIds.filter((id) => id !== person.id).map((id) => persons.find((item) => item.id === id)?.fullName).filter(Boolean).join(", ");
  const initials = person.fullName.split(/\s+/).slice(0, 2).map((part) => part[0]).join("");
  const avatarUrl = getPersonAvatarUrl(person);
  const canAddChild = Boolean(ownUnit);
  const generation = getPersonGeneration({ persons, familyUnits, rootFamilyUnitId, simulation }, person.id);
  const handleDelete = () => { const impact = ownUnit && ownUnit.childIds.length ? ` ${ownUnit.childIds.length} anak tetap disimpan sebagai anggota dan relasinya dibersihkan.` : ""; if (window.confirm(`Hapus ${person.fullName} secara permanen?${impact}\n\nTindakan ini tidak dapat dipulihkan.`)) { deletePerson(person.id); onClose(); } };
  return <><motion.div className="drawer-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .18 }} onClick={onClose} /><motion.aside className="detail-drawer" aria-label="Detail anggota" initial={{ x: 28, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: .22, ease: "easeOut" }}><button className="drawer-close" onClick={onClose} aria-label="Tutup"><X size={16} /></button><div className="drawer-head">{avatarUrl ? <img className="drawer-photo" src={avatarUrl} alt="" /> : <div className="person-avatar drawer-photo">{initials}</div>}<h2 className="serif">{person.fullName}</h2>{person.nickname && <p>{person.nickname}</p>}<span className="demo-badge" style={{ marginTop: 12 }}>Generasi {generation}</span></div><div className="detail-list"><div className="detail-item"><label>Status</label><span>{person.isAlive ? "Masih hidup" : "Telah wafat"}</span></div><div className="detail-item"><label>Jenis kelamin</label><span>{person.gender}</span></div><div className="detail-item"><label>Tanggal lahir</label><span>{person.birthDate ? new Date(person.birthDate).toLocaleDateString("id-ID", { dateStyle: "long" }) : "Belum diisi"}</span></div>{person.deathDate && <div className="detail-item"><label>Tanggal wafat</label><span>{new Date(person.deathDate).toLocaleDateString("id-ID", { dateStyle: "long" })}</span></div>}<div className="detail-item"><label>Tempat lahir</label><span>{person.birthPlace ?? "Belum diisi"}</span></div><div className="detail-item"><label>Orang tua</label><span>{parents ?? "Belum terhubung"}</span></div><div className="detail-item"><label>Pasangan</label><span>{partners || "Belum terhubung"}</span></div><div className="detail-item"><label>Saudara kandung</label><span>{siblings || "Belum terhubung"}</span></div><div className="detail-item" style={{ gridColumn: "1 / -1" }}><label>Anak</label><span>{children || "Belum memiliki data anak"}</span></div>{person.residence && <div className="detail-item"><label>Domisili</label><span>{person.residence}</span></div>}{person.occupation && <div className="detail-item"><label>Pekerjaan</label><span>{person.occupation}</span></div>}</div>{person.biography && <p style={{ color: "var(--warm-grey)", fontSize: 13, lineHeight: 1.7 }}>{person.biography}</p>}<div className="drawer-actions">{canEdit && <><button className="drawer-action" onClick={onEdit}><Edit3 size={15} /> Edit profil</button><button className="drawer-action" onClick={onAddSpouse}><Heart size={15} /> Tambah pasangan</button>{canAddChild && <button className="drawer-action" onClick={onAddChild}><Plus size={15} /> Tambah anak</button>}{parentUnit && <button className="drawer-action" onClick={onEditRelationship}><UsersRound size={15} /> Perbaiki hubungan orang tua</button>}<button className="drawer-action danger" onClick={handleDelete}><Trash2 size={15} /> Hapus anggota</button></>}<button className="drawer-action" onClick={onFocus}><GitBranch size={15} /> Fokus pada anggota ini</button></div></motion.aside></>;
}

