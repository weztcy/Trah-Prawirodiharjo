import Link from "next/link";

export function SiteHeader({ active }: { active?: string }) {
  return <header className="site-header"><div className="site-header-inner"><Link href="/" className="brand" aria-label="Trah Prawirodiharjo"><span className="brand-mark">T</span><span><span className="brand-title">Trah Prawirodiharjo</span><span className="brand-subtitle">Arsip keluarga digital</span></span></Link><nav className="site-nav" aria-label="Navigasi utama"><Link className={active === "home" ? "active" : ""} href="/">Beranda</Link><Link className={active === "tree" ? "active" : ""} href="/silsilah">Silsilah</Link><Link className={active === "members" ? "active" : ""} href="/anggota">Direktori</Link><Link className={active === "history" ? "active" : ""} href="/riwayat">Riwayat</Link><Link className={active === "about" ? "active" : ""} href="/tentang">Tentang</Link></nav><div className="header-actions"><span className="header-status"><i /> Arsip keluarga</span><Link href="/silsilah" className="header-action">Jelajahi silsilah <span aria-hidden="true">â†—</span></Link></div></div></header>;
}

