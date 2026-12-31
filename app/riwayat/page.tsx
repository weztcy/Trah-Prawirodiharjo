"use client";

import { Clock3 } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { useFamilyStore } from "@/stores/family-store";
import { useEffect, useState } from "react";
import { useFamilySync } from "@/hooks/use-family-sync";

export default function HistoryPage() {
  useFamilySync();
  const logs = useFamilyStore((state) => state.activityLogs);
  const persons = useFamilyStore((state) => state.persons);
  const syncStatus = useFamilyStore((state) => state.syncStatus);
  const [remoteLogs, setRemoteLogs] = useState<{ id: string; action_type: string; entity_id?: string; created_at: string }[]>([]);
  useEffect(() => { if (syncStatus === "remote") void fetch("/api/activity", { cache: "no-store" }).then((response) => response.ok ? response.json() : []).then((data: { id: string; action_type: string; entity_id?: string; created_at: string }[]) => setRemoteLogs(data)); }, [syncStatus]);
  const visibleLogs = syncStatus === "remote" ? remoteLogs.map((log) => ({ id: log.id, action: log.action_type, entity: log.entity_id, createdAt: log.created_at })) : logs;
  return <><SiteHeader active="history" /><main className="page-wrap premium-page"><div className="page-heading premium-heading"><div><span className="eyebrow">Jejak perubahan</span><h1 className="serif">Riwayat aktivitas</h1><p>Setiap pembaruan meninggalkan jejak agar arsip ini tumbuh dengan transparan.</p></div><div className="heading-stat"><strong>{String(visibleLogs.length).padStart(2, "0")}</strong><span>catatan tersimpan</span></div></div><section className="history-layout"><aside className="history-aside"><span className="eyebrow">Status arsip</span><div className="history-pulse"><i /> {syncStatus === "remote" ? "Supabase tersambung" : syncStatus === "loading" ? "Memuat arsip" : "Sinkronisasi gagal"}</div><p>Aktivitas penambahan anggota, pembaruan hubungan, dan perubahan profil muncul di sini.</p><div className="history-aside-rule" /><span className="history-aside-label">Pembaruan terakhir</span><strong>{visibleLogs[0] ? new Date(visibleLogs[0].createdAt).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" }) : "Belum ada catatan"}</strong></aside><section className="activity-card"><div className="activity-card-head"><div><span className="eyebrow">Log keluarga</span><h2 className="serif">Jejak yang tersimpan.</h2></div><Clock3 size={19} /></div>{visibleLogs.length === 0 ? <div className="empty-state activity-empty">Belum ada aktivitas pada sesi ini.</div> : <div className="activity-feed">{visibleLogs.map((log) => { const person = persons.find((item) => item.id === log.entity); return <div className="activity-item" key={log.id}><div className="activity-icon"><Clock3 size={15} /></div><div className="activity-copy"><strong>{log.action}</strong><span>{person?.fullName ?? "Data keluarga"}</span></div><time>{new Date(log.createdAt).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</time></div>; })}</div>}</section></section></main></>;
}

