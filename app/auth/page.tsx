"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowRight, Mail, ShieldCheck } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default function AuthPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setStatus(""); setError("");
    if (!isSupabaseConfigured) { setError("Supabase belum dikonfigurasi. Mode demo lokal dapat langsung digunakan."); return; }
    const { error: authError } = await createSupabaseBrowserClient().auth.signInWithOtp({ email, options: { emailRedirectTo: `${window.location.origin}/silsilah` } });
    if (authError) setError(authError.message); else setStatus("Tautan akses sudah dikirim. Periksa email keluarga Anda.");
  };
  return <main className="auth-page"><div className="auth-shell"><aside className="auth-visual"><Link href="/" className="brand auth-brand"><span className="brand-mark">T</span><span><span className="brand-title">Trah Prawirodiharjo</span><span className="brand-subtitle">Arsip keluarga digital</span></span></Link><div className="auth-visual-copy"><span className="eyebrow">Akses keluarga</span><h1 className="serif">Nama-nama yang menyatukan kita.</h1><p>Ruang aman untuk merawat hubungan, cerita, dan ingatan lintas generasi.</p></div><div className="auth-visual-footer"><span>TP / 2026</span><span><i /> Private family archive</span></div></aside><section className="auth-card"><div className="auth-card-head"><span className="auth-icon"><ShieldCheck size={18} /></span><span className="eyebrow">Masuk ke arsip</span></div><h2 className="serif">Selamat datang kembali.</h2><p>Gunakan alamat email keluarga yang telah diundang untuk menerima tautan masuk tanpa password.</p><form onSubmit={submit}><div className="form-field"><label htmlFor="email">Email keluarga</label><input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="nama@contoh.id" /></div>{status && <p className="auth-feedback success">{status}</p>}{error && <p className="auth-feedback error-text">{error}</p>}<button className="button-primary auth-submit" type="submit">Kirim tautan masuk <Mail size={15} /></button></form><div className="auth-divider"><span>atau</span></div><Link href="/silsilah" className="button-secondary auth-demo">Lanjutkan demo lokal <ArrowRight size={15} /></Link><small className="auth-footnote">Akses ini dirancang untuk anggota keluarga yang telah diundang.</small></section></div></main>;
}

