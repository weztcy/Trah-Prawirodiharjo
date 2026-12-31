"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { KeyRound, ShieldCheck } from "lucide-react";
import { isEditorAuthConfigured } from "@/lib/supabase/env";

export default function AuthPage() {
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setStatus("");
    setError("");
    if (!isEditorAuthConfigured) {
      setError("Password editor belum dikonfigurasi di environment production.");
      return;
    }
    const response = await fetch("/api/auth/password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    const body = await response.json().catch(() => ({})) as { error?: string };
    if (!response.ok) {
      setError(body.error ?? "Akses edit gagal.");
      return;
    }
    setStatus("Akses edit terbuka.");
    const next = new URLSearchParams(window.location.search).get("next") ?? "/silsilah";
    window.location.assign(next.startsWith("/") ? next : "/silsilah");
  };
  return <main className="auth-page"><div className="auth-shell"><aside className="auth-visual"><Link href="/" className="brand auth-brand"><span className="brand-mark">T</span><span><span className="brand-title">Trah Prawirodiharjo</span><span className="brand-subtitle">Arsip keluarga digital</span></span></Link><div className="auth-visual-copy"><span className="eyebrow">Akses editor</span><h1 className="serif">Nama-nama yang menyatukan kita.</h1><p>Peta silsilah dapat dibaca siapa saja. Gunakan password keluarga untuk memperbarui arsip.</p></div><div className="auth-visual-footer"><span>TP / 2026</span><span><i /> Public family map</span></div></aside><section className="auth-card"><div className="auth-card-head"><span className="auth-icon"><ShieldCheck size={18} /></span><span className="eyebrow">Masuk untuk mengedit</span></div><h2 className="serif">Buka akses editor.</h2><p>Masukkan password keluarga untuk menambah anggota, memperbarui hubungan, dan mengelola foto profil.</p><form onSubmit={submit}><div className="form-field"><label htmlFor="password">Password keluarga</label><input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required placeholder="Masukkan password" autoFocus /></div>{status && <p className="auth-feedback success">{status}</p>}{error && <p className="auth-feedback error-text">{error}</p>}<button className="button-primary auth-submit" type="submit">Buka akses edit <KeyRound size={15} /></button></form><small className="auth-footnote">Peta silsilah tetap dapat dibaca tanpa login.</small></section></div></main>;
}
