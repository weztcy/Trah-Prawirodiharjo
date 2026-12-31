/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, GitBranch, HeartHandshake, Users } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { HeritageCarousel } from "@/components/home/heritage-carousel";
import { generateDemoData } from "@/lib/demo-data";
import { deriveGenerations } from "@/lib/family-graph";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { fetchRemoteFamilyData } from "@/lib/supabase/remote-data";

export const dynamic = "force-dynamic";

async function getHomeData() {
  if (!isSupabaseConfigured) return generateDemoData();
  try {
    const client = await createSupabaseServerClient();
    const { data: { user } } = await client.auth.getUser();
    return user ? await fetchRemoteFamilyData(client) : generateDemoData();
  } catch {
    return generateDemoData();
  }
}

export default async function HomePage() {
  const data = await getHomeData();
  const generations = Math.max(...deriveGenerations(data).values());
  const couples = data.familyUnits.filter((unit) => unit.partnerIds.length === 2).length;
  const branches = data.familyUnits.filter((unit) => unit.generation === 2).length;
  const archiveFaces = data.persons.slice(0, 3);

  return (
    <>
      <SiteHeader active="home" />
      <main>
        <section className="hero">
          <div>
            <span className="eyebrow">Trah Prawirodiharjo</span><span className="demo-badge" style={{ marginLeft: 12 }}>{data.simulation ? "Mode demo lokal" : "Data keluarga tersinkron"}</span>
            <h1 className="serif">Merawat Akar, Menyambung Generasi.</h1>
            <p className="hero-copy">Sebuah arsip keluarga digital yang hangat untuk menyimpan nama, hubungan, dan cerita lintas generasi. Jelajahi silsilah, lengkapi data, dan bantu menjaga ingatan keluarga tetap hidup.</p>
            <div className="button-row"><Link className="button-primary" href="/silsilah">Jelajahi Silsilah Keluarga <ArrowRight size={15} /></Link><Link className="button-secondary" href="/tentang">Tentang trah</Link></div>
          </div>
          <HeritageCarousel />
        </section>

        <section className="stats-band" aria-label="Ringkasan silsilah"><div className="stats-band-intro"><span className="eyebrow">Arsip yang terus hidup</span><strong>01</strong></div><div className="stat"><div className="stat-value">{data.persons.length}</div><div className="stat-label">Anggota tercatat</div></div><div className="stat"><div className="stat-value">{generations}</div><div className="stat-label">Generasi</div></div><div className="stat"><div className="stat-value">{couples}</div><div className="stat-label">Pasangan</div></div><div className="stat"><div className="stat-value">{branches}</div><div className="stat-label">Cabang keluarga</div></div></section>

        <div className="home-marquee" aria-hidden="true"><span>Nama</span><i /><span>Hubungan</span><i /><span>Cerita</span><i /><span>Warisan</span><i /><span>Nama</span><i /><span>Hubungan</span></div>

        <section className="home-feature-section"><div className="home-section-heading"><div><span className="eyebrow">Ruang bersama</span><h2 className="serif">Dokumentasi yang tumbuh bersama.</h2></div><p>Setiap anggota keluarga dapat ikut merawat arsip ini. Tambahkan pasangan, sambungkan anak, atau lengkapi profil langsung dari peta silsilah.</p></div><div className="home-feature-grid"><article className="home-feature-card home-feature-card-main"><span className="home-card-number">01 / 03</span><BookOpen className="feature-icon" size={25} /><h3>Arsip yang hidup</h3><p>Data keluarga disusun sebagai hubungan yang dapat terus diperbarui, bukan daftar nama yang membeku.</p><Link href="/anggota" className="feature-link">Lihat direktori <ArrowUpRight size={15} /></Link></article><article className="home-feature-card home-feature-card-dark"><span className="home-card-number">02 / 03</span><GitBranch className="feature-icon" size={25} /><h3>Peta lintas generasi</h3><p>Jelajahi cabang keluarga dengan kanvas interaktif yang membantu melihat hubungan secara utuh.</p><Link href="/silsilah" className="feature-link">Buka silsilah <ArrowUpRight size={15} /></Link></article><article className="home-feature-card home-feature-card-accent"><span className="home-card-number">03 / 03</span><HeartHandshake className="feature-icon" size={25} /><h3>Dikerjakan bersama</h3><p>Seluruh keluarga yang memiliki akses dapat berkontribusi untuk melengkapi informasi bersama-sama.</p><Link href="/tentang" className="feature-link">Kenali ruang ini <ArrowUpRight size={15} /></Link></article></div></section>

        <section className="home-archive-section"><div className="home-archive-copy"><span className="eyebrow">Potongan arsip</span><h2 className="serif">Setiap nama punya tempat.</h2><p>Mulai dari keluarga inti, lalu biarkan hubungan berkembang menjadi peta yang utuh.</p><Link className="button-primary" href="/anggota">Jelajahi semua anggota <Users size={15} /></Link></div><div className="home-archive-stack">{archiveFaces.map((person, index) => <div className={`archive-person archive-person-${index + 1}`} key={person.id}>{person.avatarUrl ? <img src={person.avatarUrl} alt="" /> : <div className="person-avatar">{person.fullName.slice(0, 1)}</div>}<div><span>G{person.generation}</span><strong>{person.fullName}</strong></div><ArrowUpRight size={15} /></div>)}</div></section>

        <section className="quote-block"><p>â€œYang kita wariskan bukan hanya nama, tetapi juga ingatan tentang dari mana kita berasal.â€</p><small>Catatan keluarga Â· Trah Prawirodiharjo</small></section>
        <section className="home-cta-section"><div><span className="eyebrow">Mulai menjelajah</span><h2 className="serif">Lihat hubungan yang membentuk kita.</h2></div><Link className="button-primary" href="/silsilah">Buka peta keluarga <Users size={15} /></Link></section>
      </main>
      <footer className="footer"><span>Â© {new Date().getFullYear()} Trah Prawirodiharjo</span><span>Merawat akar, menyambung generasi.</span></footer>
    </>
  );
}

