"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const navigationLinks = [
  ["home", "/", "Beranda"],
  ["tree", "/silsilah", "Silsilah"],
  ["members", "/anggota", "Direktori"],
  ["gallery", "/galeri", "Galeri"],
  ["about", "/tentang", "Tentang"],
] as const;

export function SiteHeader({ active }: { active?: string }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return <header className="site-header">
    <div className="site-header-inner">
      <Link href="/" className="brand" aria-label="Trah Prawirodiharjo" onClick={() => setMenuOpen(false)}>
        <span className="brand-mark">T</span>
        <span><span className="brand-title">Trah Prawirodiharjo</span><span className="brand-subtitle">Arsip keluarga digital</span></span>
      </Link>
      <nav className="site-nav" aria-label="Navigasi utama">
        {navigationLinks.map(([key, href, label]) => <Link key={key} className={active === key ? "active" : ""} href={href}>{label}</Link>)}
      </nav>
      <div className="header-actions">
        <Link href="/auth?next=/dashboard" className="header-action header-dashboard-login">Login dashboard <span aria-hidden="true">↗</span></Link>
        <Link href="/silsilah" className="header-action">Jelajahi silsilah <span aria-hidden="true">↗</span></Link>
      </div>
      <button className="mobile-nav-toggle" type="button" aria-expanded={menuOpen} aria-controls="mobile-nav-panel" aria-label={menuOpen ? "Tutup navigasi" : "Buka navigasi"} onClick={() => setMenuOpen((value) => !value)}>
        {menuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
    </div>
    <div id="mobile-nav-panel" className={`mobile-nav-panel${menuOpen ? " is-open" : ""}`} aria-hidden={!menuOpen}>
      <nav aria-label="Navigasi mobile">
        {navigationLinks.map(([key, href, label]) => <Link key={key} className={active === key ? "active" : ""} href={href} onClick={() => setMenuOpen(false)}>{label}</Link>)}
      </nav>
      <div className="mobile-nav-actions">
        <Link href="/auth?next=/dashboard" className="header-action" onClick={() => setMenuOpen(false)}>Login dashboard <span aria-hidden="true">↗</span></Link>
        <Link href="/silsilah" className="button-secondary" onClick={() => setMenuOpen(false)}>Jelajahi silsilah <span aria-hidden="true">↗</span></Link>
      </div>
    </div>
  </header>;
}
