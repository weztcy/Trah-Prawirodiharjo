"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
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
  return <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 20 }}><div className="modal" style={{ maxWidth: 460 }}><Link href="/" className="brand"><span className="brand-mark">T</span><span><span className="brand-title">Trah Prawirodiharjo</span><span className="brand-subtitle">Akses keluarga</span></span></Link><h1 className="serif" style={{ color: "var(--forest)", fontSize: 32, margin: "35px 0 10px" }}>Masuk ke arsip keluarga</h1><p>Gunakan alamat email yang telah diundang untuk menerima tautan masuk tanpa password.</p><form onSubmit={submit}><div className="form-field"><label htmlFor="email">Email keluarga</label><input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="nama@contoh.id" /></div>{status && <p style={{ color: "var(--forest)", marginTop: 12 }}>{status}</p>}{error && <p className="error-text" style={{ marginTop: 12 }}>{error}</p>}<button className="button-primary" style={{ marginTop: 20 }} type="submit">Kirim tautan masuk <Mail size={15} /></button></form><Link href="/silsilah" className="button-secondary" style={{ marginTop: 12 }}>Lanjutkan demo lokal <ArrowRight size={15} /></Link></div></main>;
}

