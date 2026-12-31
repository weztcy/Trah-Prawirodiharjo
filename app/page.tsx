import Link from "next/link";
import { ArrowRight, BookOpen, GitBranch, HeartHandshake, Users } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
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
          <div className="hero-art" aria-label="Ilustrasi silsilah keluarga">
            <div className="mini-tree"><div className="mini-person-row"><div className="mini-person"><span /><span /></div><div className="mini-person"><span /><span /></div></div><div className="mini-connector" /><div className="mini-person-row"><div className="mini-person"><span /><span /></div><div className="mini-person"><span /><span /></div><div className="mini-person"><span /><span /></div></div><div className="mini-connector" /><div className="mini-person-row"><div className="mini-person"><span /><span /></div><div className="mini-person"><span /><span /></div><div className="mini-person"><span /><span /></div><div className="mini-person"><span /><span /></div></div></div>
            <span className="art-label">Peta keluarga Â· lima generasi</span>
          </div>
        </section>
        <section className="stats-band" aria-label="Ringkasan silsilah"><div className="stat"><div className="stat-value">{data.persons.length}</div><div className="stat-label">Anggota tercatat</div></div><div className="stat"><div className="stat-value">{generations}</div><div className="stat-label">Generasi</div></div><div className="stat"><div className="stat-value">{couples}</div><div className="stat-label">Pasangan</div></div><div className="stat"><div className="stat-value">{branches}</div><div className="stat-label">Cabang keluarga</div></div></section>
        <section className="section"><div className="section-header"><div><span className="eyebrow">Ruang bersama</span><h2>Dokumentasi yang tumbuh bersama.</h2></div><p className="section-lead">Setiap anggota keluarga dapat ikut merawat arsip ini. Tambahkan pasangan, sambungkan anak, atau lengkapi profil langsung dari peta silsilah.</p></div><div className="feature-grid"><div className="feature-card"><BookOpen className="feature-icon" size={22} /><h3>Arsip yang hidup</h3><p>Data keluarga disusun sebagai hubungan yang dapat terus diperbarui, bukan daftar nama yang membeku.</p></div><div className="feature-card"><GitBranch className="feature-icon" size={22} /><h3>Peta lintas generasi</h3><p>Jelajahi cabang keluarga dengan kanvas interaktif yang membantu melihat hubungan secara utuh.</p></div><div className="feature-card"><HeartHandshake className="feature-icon" size={22} /><h3>Dikerjakan bersama</h3><p>Seluruh keluarga yang memiliki akses dapat berkontribusi untuk melengkapi informasi bersama-sama.</p></div></div></section>
        <section className="quote-block"><p>â€œYang kita wariskan bukan hanya nama, tetapi juga ingatan tentang dari mana kita berasal.â€</p><small>Catatan keluarga Â· Trah Prawirodiharjo</small></section>
        <section className="section"><div className="section-header"><div><span className="eyebrow">Mulai menjelajah</span><h2>Lihat hubungan yang membentuk kita.</h2></div><Link className="button-primary" href="/silsilah">Buka peta keluarga <Users size={15} /></Link></div></section>
      </main>
      <footer className="footer"><span>Â© {new Date().getFullYear()} Trah Prawirodiharjo</span><span>Merawat akar, menyambung generasi.</span></footer>
    </>
  );
}

