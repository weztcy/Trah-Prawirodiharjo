import { Archive, Eye, HeartHandshake, MapPin, ShieldCheck } from 'lucide-react';
import { SiteHeader } from '@/components/layout/site-header';
import { FamilyGallery, type FamilyGalleryItem } from '@/components/about/family-gallery';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { fetchRemoteFamilyData } from '@/lib/supabase/remote-data';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { getPersonAvatarUrl } from '@/lib/profile-assets';

const principles = [
  { icon: Archive, title: 'Warisan yang tertata', copy: 'Nama, hubungan, dan cerita dirapikan agar mudah ditelusuri oleh keluarga lintas generasi.' },
  { icon: Eye, title: 'Cerita yang terbuka', copy: 'Konteks dan catatan keluarga dirawat bersama sebagai bagian dari identitas keluarga.' },
  { icon: ShieldCheck, title: 'Ruang yang terjaga', copy: 'Peta silsilah dapat dibaca publik, sedangkan pembaruan arsip menggunakan password editor keluarga.' },
  { icon: HeartHandshake, title: 'Dikerjakan bersama', copy: 'Setiap anggota dapat membantu melengkapi informasi yang mereka miliki.' },
];

const milestones = [
  { index: '01', title: 'Satu nama', copy: 'Setiap arsip dimulai dari satu orang yang ingin dikenali dan diingat.' },
  { index: '02', title: 'Satu hubungan', copy: 'Hubungan pasangan, orang tua, dan anak menyusun peta keluarga secara bertahap.' },
  { index: '03', title: 'Satu cerita', copy: 'Foto, catatan, dan kenangan memberi konteks pada nama-nama yang tersimpan.' },
  { index: '04', title: 'Ruang bersama', copy: 'Keluarga dapat melanjutkan arsip ini bersama-sama dari mana pun mereka berada.' },
];

async function getGalleryItems(): Promise<FamilyGalleryItem[]> {
  if (!isSupabaseConfigured) return [];
  try {
    const client = await createSupabaseServerClient();
    const { data: { user } } = await client.auth.getUser();
    if (!user) return [];
    const family = await fetchRemoteFamilyData(client);
    return family.persons.flatMap((person) => { const avatarUrl = getPersonAvatarUrl(person); return avatarUrl ? [{ id: person.id, src: avatarUrl, alt: `Foto profil ${person.fullName}`, title: person.fullName, category: `Generasi ${person.generation}`, place: person.birthPlace ?? person.residence ?? 'Arsip keluarga', note: person.biography ?? 'Foto profil anggota keluarga yang tersimpan di arsip privat.' }] : []; });
  } catch {
    return [];
  }
}

export default async function AboutPage() {
  const galleryItems = await getGalleryItems();
  return <><SiteHeader active="about" /><main className="page-wrap premium-page about-page"><section className="about-hero"><div><span className="eyebrow">Tentang trah</span><h1 className="serif">Satu keluarga. Banyak jalan pulang.</h1></div><p>Trah Prawirodiharjo adalah ruang privat untuk menyimpan nama, hubungan, foto, dan cerita keluarga dari generasi ke generasi.</p></section><section className="about-intro-grid"><div className="about-intro-copy"><span className="about-card-number">ARSIP / 01</span><h2 className="serif">Menyimpan siapa kita, dari mana kita berasal.</h2><p>Arsip ini dibangun agar keluarga memiliki satu tempat untuk mengenali hubungan, melengkapi profil, dan menambahkan cerita yang ingin diwariskan.</p><p>Setiap anggota keluarga dapat membantu merawat informasi bersama. Mulai dari satu nama, lalu sambungkan hubungan dan foto ketika datanya sudah siap.</p><div className="about-location"><MapPin size={16} /><span>Trah Prawirodiharjo</span><i /><span>Arsip keluarga privat</span></div></div><div className="about-photo-panel about-archive-art" aria-label="Ruang arsip keluarga"><div className="about-archive-orbit about-archive-orbit-outer" /><div className="about-archive-orbit about-archive-orbit-inner" /><div className="about-archive-mark">TP</div><span className="about-photo-label">TRAH PRAWIRODIHARJO <i /> FAMILY ARCHIVE</span><div className="about-photo-copy"><span>Ruang keluarga privat</span><strong>Ingatan yang dirawat bersama.</strong></div><span className="about-photo-index">NAMA / HUBUNGAN / CERITA</span></div></section><section className="about-facts" aria-label="Ruang arsip"><div><strong>01</strong><span>Nama</span></div><div><strong>02</strong><span>Hubungan</span></div><div><strong>03</strong><span>Cerita</span></div><div><strong>04</strong><span>Foto</span></div></section><FamilyGallery items={galleryItems} /><section className="about-timeline-section"><div className="about-section-heading"><span className="eyebrow">Cara arsip ini tumbuh</span><h2 className="serif">Dari satu nama menjadi ruang bersama.</h2><p>Struktur keluarga dibangun bertahap agar setiap informasi memiliki konteks yang jelas.</p></div><div className="about-timeline">{milestones.map((milestone) => <article className="about-milestone" key={milestone.index}><span className="milestone-index">{milestone.index}</span><div><span className="milestone-year">Tahap {milestone.index}</span><h3>{milestone.title}</h3><p>{milestone.copy}</p></div></article>)}</div></section><section className="about-principles-section"><div className="about-section-heading"><span className="eyebrow">Nilai arsip</span><h2 className="serif">Ruang yang terasa dekat.</h2></div><div className="about-principles-grid">{principles.map(({ icon: Icon, title, copy }, index) => <article className="about-principle-card" key={title}><span>0{index + 1}</span><Icon size={22} /><h3>{title}</h3><p>{copy}</p></article>)}</div></section><section className="about-note about-note-wide"><div><span className="eyebrow">Catatan keluarga</span><h2 className="serif">Cerita keluarga adalah pekerjaan yang terus dilanjutkan.</h2></div><div><p>Masuk ke arsip, lengkapi satu profil, lalu bantu generasi berikutnya menemukan jalan pulang.</p><span className="about-note-mark">TP / FAMILY ARCHIVE</span></div></section></main><footer className="footer"><span>Trah Prawirodiharjo</span><span>Merawat akar, menyambung generasi.</span></footer></>;
}
