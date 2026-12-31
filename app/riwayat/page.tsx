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
  return <><SiteHeader active="history" /><main className="page-wrap"><div className="page-heading"><div><span className="eyebrow">Jejak perubahan</span><h1 className="serif">Riwayat aktivitas</h1><p>Perubahan keluarga dicatat agar setiap anggota dapat melihat jejak penambahan, pembaruan hubungan, dan penghapusan.</p></div><span className="demo-badge">{syncStatus === "remote" ? "Supabase tersambung" : "Mode demo lokal"}</span></div><div className="content-card" style={{ padding: 22 }}>{visibleLogs.length === 0 ? <div style={{ color: "var(--warm-grey)", padding: 24, textAlign: "center" }}>Belum ada aktivitas pada sesi ini.</div> : visibleLogs.map((log) => { const person = persons.find((item) => item.id === log.entity); return <div key={log.id} style={{ display: "flex", gap: 13, padding: "15px 4px", borderBottom: "1px solid var(--line)", alignItems: "flex-start" }}><Clock3 size={17} color="var(--gold)" /><div><strong style={{ color: "var(--forest)", fontSize: 13 }}>{log.action}</strong><div style={{ color: "var(--warm-grey)", fontSize: 11, marginTop: 4 }}>{person?.fullName ?? "Data keluarga"} Â· {new Date(log.createdAt).toLocaleString("id-ID")}</div></div></div>; })}</div></main></>;
}

