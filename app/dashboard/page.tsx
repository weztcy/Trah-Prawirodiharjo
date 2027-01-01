'use client';
/* eslint-disable @next/next/no-img-element */

import Link from 'next/link';
import { type ReactNode, useEffect, useState } from 'react';
import { ArrowUpRight, Camera, GitBranch, History, Home, Image as ImageIcon, LayoutDashboard, LockKeyhole, ShieldCheck } from 'lucide-react';
import { FamilyTreeCanvas } from '@/components/family-tree/family-tree-canvas';
import { defaultHeroSlides, type HeroSlide } from '@/lib/default-hero';

const sections = [
  { key: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
  { key: 'hero', label: 'Hero landing page', icon: ImageIcon },
  { key: 'tree', label: 'Silsilah keluarga', icon: GitBranch },
  { key: 'gallery', label: 'Gallery foto', icon: Camera },
  { key: 'history', label: 'Riwayat perubahan', icon: History },
] as const;

type SiteAssetSummary = { path: string; url: string; name: string };
type GalleryAsset = SiteAssetSummary & { id: string; title: string; category: string; place: string; note: string; alt: string };
type ActivityItem = { id: string; action_type: string; entity_id?: string; created_at: string; new_data?: Record<string, unknown> };

const activityLabels: Record<string, string> = {
  member_updated: 'Profil anggota diperbarui',
  member_deleted: 'Anggota dihapus',
  spouse_added: 'Pasangan ditambahkan',
  child_added: 'Anak ditambahkan',
  parent_relationship_updated: 'Hubungan orang tua diperbarui',
};

export default function DashboardPage() {
  const [active, setActive] = useState<(typeof sections)[number]['key']>('overview');
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [metrics, setMetrics] = useState({ members: 'â€”', generations: 'â€”', couples: 'â€”', photos: '12' });
  const [activityCount, setActivityCount] = useState('â€”');
  const [activityLogs, setActivityLogs] = useState<ActivityItem[]>([]);
  const [memberNames, setMemberNames] = useState<Record<string, string>>({});
  const [heroFile, setHeroFile] = useState<File | null>(null);
  const [heroPreview, setHeroPreview] = useState('');
  const [heroSlot, setHeroSlot] = useState(1);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(defaultHeroSlides);
  const [heroModal, setHeroModal] = useState<'add' | 'edit' | null>(null);
  const [editingHeroId, setEditingHeroId] = useState<string | null>(null);
  const [heroForm, setHeroForm] = useState({ eyebrow: '', title: '', caption: '', alt: '' });
  const [galleryFile, setGalleryFile] = useState<File | null>(null);
  const [galleryAssets, setGalleryAssets] = useState<GalleryAsset[]>([]);
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [galleryModal, setGalleryModal] = useState<'add' | 'edit' | null>(null);
  const [galleryForm, setGalleryForm] = useState({ title: '', category: 'Keluarga', place: 'Arsip digital', note: '', alt: '' });
  const [uploading, setUploading] = useState(false);
  const [assetStatus, setAssetStatus] = useState('');

  useEffect(() => {
    void fetch('/api/auth/status', { cache: 'no-store' })
      .then((response) => response.json())
      .then((body: { canEdit?: boolean }) => {
        if (!body.canEdit) window.location.assign('/auth?next=/dashboard');
        else {
          setAuthorized(true);
          void Promise.all([
            fetch('/api/family', { cache: 'no-store' }).then((response) => response.ok ? response.json() : null),
            fetch('/api/activity', { cache: 'no-store' }).then((response) => response.ok ? response.json() : null),
          ]).then(([family, activity]) => {
            if (family?.persons && family?.familyUnits) {
              const generations = new Set(family.persons.map((person: { generation?: number }) => person.generation).filter(Boolean)).size;
              const couples = family.familyUnits.filter((unit: { partnerIds?: string[] }) => (unit.partnerIds?.length ?? 0) > 1).length;
              setMetrics({ members: String(family.persons.length), generations: String(generations).padStart(2, '0'), couples: String(couples), photos: '12' });
              setMemberNames(Object.fromEntries(family.persons.map((person: { id: string; fullName: string }) => [person.id, person.fullName])));
            }
            if (Array.isArray(activity)) {
              setActivityCount(String(activity.length));
              setActivityLogs(activity as ActivityItem[]);
            }
          }).catch(() => undefined);
          fetch('/api/site-assets', { cache: 'no-store' }).then((response) => response.ok ? response.json() : null).then((body: { heroSlides?: HeroSlide[]; gallery?: GalleryAsset[] } | null) => {
            setHeroSlides(body?.heroSlides?.length ? body.heroSlides : defaultHeroSlides);
            setGalleryAssets(body?.gallery ?? []);
          }).catch(() => undefined);
        }
      })
      .catch(() => window.location.assign('/auth?next=/dashboard'));
  }, []);

  if (!authorized) return <main className="dashboard-loading"><div className="dashboard-loading-mark"><ShieldCheck size={22} /></div><span>Memeriksa akses editor</span></main>;

  const selectHero = (file: File | undefined, slot: number) => {
    if (!file) return;
    setHeroSlot(slot);
    setHeroFile(file);
    setHeroPreview(URL.createObjectURL(file));
    setAssetStatus('');
  };

  const uploadAsset = async (kind: 'hero' | 'gallery', file: File | null, slot = 1) => {
    if (!file) return;
    setUploading(true);
    setAssetStatus('Mengunggah fotoâ€¦');
    const form = new FormData();
    form.set('kind', kind);
    form.set('file', file);
    if (kind === 'hero') form.set('slot', String(slot));
    if (kind === 'hero') {
      form.set('eyebrow', heroForm.eyebrow);
      form.set('title', heroForm.title);
      form.set('caption', heroForm.caption);
      form.set('alt', heroForm.alt);
    } else {
      form.set('title', galleryForm.title);
      form.set('category', galleryForm.category);
      form.set('place', galleryForm.place);
      form.set('note', galleryForm.note);
      form.set('alt', galleryForm.alt);
    }
    try {
      const response = await fetch('/api/site-assets', { method: 'POST', body: form });
      const body = await response.json().catch(() => ({})) as { error?: string; path?: string; url?: string | null };
      if (!response.ok) throw new Error(body.error ?? 'Upload foto gagal.');
      setAssetStatus(kind === 'hero' ? 'Foto hero berhasil diperbarui.' : 'Foto berhasil ditambahkan ke gallery.');
      if (kind === 'hero') {
        setHeroFile(null);
        setHeroPreview('');
        setHeroModal(null);
        setEditingHeroId(null);
        const assets = await fetch('/api/site-assets', { cache: 'no-store' }).then((result) => result.ok ? result.json() : null).catch(() => null) as { heroSlides?: HeroSlide[] } | null;
        setHeroSlides(assets?.heroSlides?.length ? assets.heroSlides : defaultHeroSlides);
      }
      else {
        setGalleryFile(null);
        setGalleryForm({ title: '', category: 'Keluarga', place: 'Arsip digital', note: '', alt: '' });
        setGalleryModal(null);
        setEditingGalleryId(null);
        const assets = await fetch('/api/site-assets', { cache: 'no-store' }).then((result) => result.ok ? result.json() : null).catch(() => null) as { gallery?: GalleryAsset[] } | null;
        setGalleryAssets(assets?.gallery ?? []);
      }
    } catch (error) {
      setAssetStatus(error instanceof Error ? error.message : 'Upload foto gagal.');
    } finally {
      setUploading(false);
    }
  };

  const removeHeroAsset = async (slide: HeroSlide) => {
    setUploading(true);
    setAssetStatus('Menghapus foto heroâ€¦');
    try {
      const response = await fetch('/api/site-assets', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: slide.id, path: slide.path }) });
      const body = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) throw new Error(body.error ?? 'Foto hero gagal dihapus.');
      setHeroPreview('');
      const assets = await fetch('/api/site-assets', { cache: 'no-store' }).then((result) => result.ok ? result.json() : null).catch(() => null) as { heroSlides?: HeroSlide[] } | null;
      setHeroSlides(assets?.heroSlides?.length ? assets.heroSlides : defaultHeroSlides);
      setAssetStatus('Foto hero dihapus. Slot kembali menggunakan foto bawaan.');
    } catch (error) {
      setAssetStatus(error instanceof Error ? error.message : 'Foto hero gagal dihapus.');
    } finally {
      setUploading(false);
    }
  };

  const openEditHero = (slide: HeroSlide) => {
    setEditingHeroId(slide.id);
    setHeroForm({ eyebrow: slide.eyebrow, title: slide.title, caption: slide.caption, alt: slide.alt });
    setHeroModal('edit');
    setAssetStatus('');
  };

  const openAddHero = () => {
    if (heroSlides.length >= 3) return;
    setEditingHeroId(null);
    setHeroSlot(heroSlides.length + 1);
    setHeroFile(null);
    setHeroPreview('');
    setHeroForm({ eyebrow: 'Ruang bersama', title: '', caption: '', alt: 'Foto keluarga Trah Prawirodiharjo' });
    setHeroModal('add');
    setAssetStatus('');
  };

  const closeHeroModal = () => {
    setHeroModal(null);
    setEditingHeroId(null);
    setHeroFile(null);
    setHeroPreview('');
    setAssetStatus('');
  };

  const saveHeroDetails = async () => {
    if (!editingHeroId) return;
    setUploading(true);
    setAssetStatus('Menyimpan keterangan heroâ€¦');
    try {
      const response = await fetch('/api/site-assets', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editingHeroId, ...heroForm }) });
      const body = await response.json().catch(() => ({})) as { error?: string; assets?: { heroSlides?: HeroSlide[] } };
      if (!response.ok) throw new Error(body.error ?? 'Keterangan hero gagal disimpan.');
      setHeroSlides(body.assets?.heroSlides?.length ? body.assets.heroSlides : heroSlides);
      closeHeroModal();
      setAssetStatus('Keterangan hero berhasil diperbarui.');
    } catch (error) {
      setAssetStatus(error instanceof Error ? error.message : 'Keterangan hero gagal disimpan.');
    } finally {
      setUploading(false);
    }
  };

  const removeGalleryAsset = async (asset: GalleryAsset) => {
    setAssetStatus('Menghapus fotoâ€¦');
    const response = await fetch('/api/site-assets', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: asset.id, path: asset.path }) });
    const body = await response.json().catch(() => ({})) as { error?: string };
    if (!response.ok) {
      setAssetStatus(body.error ?? 'Foto gagal dihapus.');
      return;
    }
    setGalleryAssets((items) => items.filter((item) => item.id !== asset.id));
    setEditingGalleryId(null);
    setGalleryModal(null);
    setAssetStatus('Foto berhasil dihapus dari gallery.');
  };

  const editGalleryAsset = (asset: GalleryAsset) => {
    setEditingGalleryId(asset.id);
    setGalleryModal('edit');
    setGalleryForm({ title: asset.title, category: asset.category, place: asset.place, note: asset.note, alt: asset.alt });
    setAssetStatus('');
  };

  const openAddGallery = () => {
    setEditingGalleryId(null);
    setGalleryFile(null);
    setGalleryForm({ title: '', category: 'Keluarga', place: 'Arsip digital', note: '', alt: '' });
    setGalleryModal('add');
    setAssetStatus('');
  };

  const closeGalleryModal = () => {
    setGalleryModal(null);
    setEditingGalleryId(null);
    setGalleryFile(null);
    setAssetStatus('');
  };

  const saveGalleryDetails = async () => {
    if (!editingGalleryId) return;
    setUploading(true);
    setAssetStatus('Menyimpan keterangan fotoâ€¦');
    try {
      const response = await fetch('/api/site-assets', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editingGalleryId, ...galleryForm }) });
      const body = await response.json().catch(() => ({})) as { error?: string; assets?: { gallery?: GalleryAsset[] } };
      if (!response.ok) throw new Error(body.error ?? 'Keterangan foto gagal disimpan.');
      setGalleryAssets(body.assets?.gallery ?? galleryAssets);
      setEditingGalleryId(null);
      setGalleryModal(null);
      setGalleryForm({ title: '', category: 'Keluarga', place: 'Arsip digital', note: '', alt: '' });
      setAssetStatus('Keterangan foto berhasil diperbarui.');
    } catch (error) {
      setAssetStatus(error instanceof Error ? error.message : 'Keterangan foto gagal disimpan.');
    } finally {
      setUploading(false);
    }
  };

  const openSection = (section: (typeof sections)[number]['key']) => {
    setActive(section);
    setAssetStatus('');
  };

  return <main className="dashboard-page">
    <aside className="dashboard-sidebar">
      <Link href="/" className="dashboard-brand"><span className="brand-mark">T</span><span><strong>Trah Prawirodiharjo</strong><small>Studio arsip keluarga</small></span></Link>
      <div className="dashboard-sidebar-label">Pusat pengelolaan</div>
      <nav className="dashboard-nav" aria-label="Menu dashboard">{sections.map(({ key, label, icon: Icon }) => <button key={key} className={active === key ? 'is-active' : ''} onClick={() => openSection(key)}><Icon size={16} /><span>{label}</span></button>)}</nav>
      <div className="dashboard-sidebar-foot"><span><i /> Akses editor aktif</span><Link href="/" className="dashboard-return-home"><Home size={14} /> Kembali ke halaman utama</Link><Link href="/silsilah">Lihat peta publik <ArrowUpRight size={14} /></Link></div>
    </aside>
    <section className="dashboard-main">
      <header className="dashboard-topbar"><div><span className="eyebrow">Dashboard editor</span><h1 className="serif">Ruang kendali keluarga.</h1></div><div className="dashboard-topbar-status"><LockKeyhole size={14} /> Sesi terlindungi</div></header>
      <div className={`dashboard-content ${active === 'tree' ? 'dashboard-content-tree' : ''}`}>
        {active === 'overview' && <><section className="dashboard-welcome"><div><span className="eyebrow">Selamat datang kembali</span><h2 className="serif">Rawat arsip, sambungkan cerita.</h2><p>Kelola tampilan, hubungan keluarga, dan koleksi foto dari satu ruang yang teratur.</p></div><div className="dashboard-welcome-mark">TP</div></section><section className="dashboard-metrics"><article><span>Anggota tercatat</span><strong>{metrics.members}</strong><small>Data pada peta publik</small></article><article><span>Generasi</span><strong>{metrics.generations}</strong><small>Lintas generasi</small></article><article><span>Pasangan</span><strong>{metrics.couples}</strong><small>Hubungan tersimpan</small></article><article><span>Foto gallery</span><strong>{metrics.photos}</strong><small>Koleksi visual aktif</small></article></section><section className="dashboard-module-grid"><button onClick={() => openSection('hero')}><ImageIcon size={20} aria-hidden="true" /><span><strong>Atur hero landing page</strong><small>Ganti visual utama dan caption beranda</small></span><ArrowUpRight size={16} aria-hidden="true" /></button><button onClick={() => openSection('tree')}><GitBranch size={20} /><span><strong>Kelola silsilah keluarga</strong><small>Buka editor graph dan data anggota</small></span><ArrowUpRight size={16} /></button><button onClick={() => openSection('gallery')}><Camera size={20} /><span><strong>Kelola gallery foto</strong><small>Tambah koleksi dan susun cerita visual</small></span><ArrowUpRight size={16} /></button><button onClick={() => openSection('history')}><History size={20} /><span><strong>Lihat riwayat</strong><small>{activityCount} aktivitas tersimpan</small></span><ArrowUpRight size={16} /></button></section></>}
        {active === 'hero' && <DashboardPanel eyebrow="Visual beranda" title="Atur hero landing page" copy="Semua gambar carousel landing page tampil di sini. Ganti foto, edit keterangannya, atau tambah slide baru sampai maksimal tiga foto."><div className="dashboard-hero-manager"><div className="dashboard-hero-toolbar"><span>{heroSlides.length} dari 3 slide terpakai</span>{heroSlides.length < 3 && <button type="button" className="button-primary" onClick={openAddHero}>Tambah foto hero</button>}</div><div className="dashboard-hero-slides">{heroSlides.map((slide, index) => { const slot = index + 1; const preview = heroPreview && heroSlot === slot ? heroPreview : slide.src; return <article className={`dashboard-hero-slide ${heroSlot === slot && heroFile ? 'is-selected' : ''}`} key={slide.id}><div className="dashboard-hero-slide-image" style={{ backgroundImage: `linear-gradient(180deg, rgba(13,48,40,.04), rgba(13,48,40,.78)), url(${preview})` }}><span>Slide 0{slot}</span><strong>{slide.title}</strong></div><div className="dashboard-hero-slide-copy"><p>{slide.caption}</p><div><button type="button" className="dashboard-secondary-button" onClick={() => openEditHero(slide)}>Edit keterangan</button><label className="dashboard-file-button">Ganti foto<input type="file" accept="image/*" onChange={(event) => selectHero(event.target.files?.[0], slot)} /></label><button type="button" className="dashboard-danger-button" disabled={uploading} onClick={() => void removeHeroAsset(slide)}>Hapus</button></div></div></article>; })}</div><div className="dashboard-hero-save-row"><span>{heroFile ? `Foto baru dipilih untuk slide 0${heroSlot}` : 'Pilih foto pada salah satu slide untuk menggantinya.'}</span><button className="button-primary" disabled={!heroFile || uploading} onClick={() => void uploadAsset('hero', heroFile, heroSlot)}>{uploading ? 'Mengunggahâ€¦' : 'Simpan perubahan'}</button></div>{assetStatus && <p className="dashboard-asset-status">{assetStatus}</p>}{heroModal && <div className="dashboard-modal-backdrop" role="dialog" aria-modal="true" aria-label={heroModal === 'edit' ? 'Edit keterangan hero' : 'Tambah foto hero'} onClick={closeHeroModal}><div className="dashboard-gallery-modal" onClick={(event) => event.stopPropagation()}><div className="dashboard-gallery-modal-heading"><div><span className="eyebrow">{heroModal === 'edit' ? 'Edit slide hero' : 'Tambah slide hero'}</span><strong>{heroModal === 'edit' ? 'Perbarui keterangan hero' : 'Tambahkan foto landing page'}</strong></div><button type="button" onClick={closeHeroModal} aria-label="Tutup modal">Ã—</button></div>{heroModal === 'add' && <label className="dashboard-file-button">Pilih foto hero<input type="file" accept="image/*" onChange={(event) => selectHero(event.target.files?.[0], heroSlot)} /></label>}<div className="dashboard-gallery-fields"><label>Eyebrow<input value={heroForm.eyebrow} onChange={(event) => setHeroForm((form) => ({ ...form, eyebrow: event.target.value }))} placeholder="Ruang bersama" /></label><label>Judul slide<input value={heroForm.title} onChange={(event) => setHeroForm((form) => ({ ...form, title: event.target.value }))} placeholder="Satu keluarga, banyak cerita." /></label><label className="full">Caption<textarea value={heroForm.caption} onChange={(event) => setHeroForm((form) => ({ ...form, caption: event.target.value }))} placeholder="Keterangan singkat untuk slide" rows={4} /></label></div><div className="dashboard-gallery-modal-actions"><button type="button" className="button-secondary" onClick={closeHeroModal}>Batal</button>{heroModal === 'edit' ? <button type="button" className="button-primary" disabled={uploading} onClick={() => void saveHeroDetails()}>Simpan keterangan</button> : <button type="button" className="button-primary" disabled={!heroFile || uploading} onClick={() => void uploadAsset('hero', heroFile, heroSlot)}>{uploading ? 'Mengunggahâ€¦' : 'Tambah foto hero'}</button>}</div>{assetStatus && <p className="dashboard-asset-status">{assetStatus}</p>}</div></div>}</div></DashboardPanel>}
        {active === 'tree' && <DashboardPanel eyebrow="Editor keluarga" title="Silsilah keluarga" copy="Edit anggota dan relasi langsung dari graph."><div className="dashboard-tree-panel"><FamilyTreeCanvas editorMode /></div></DashboardPanel>}
        {active === 'gallery' && <DashboardPanel eyebrow="Koleksi visual" title="Kelola gallery foto" copy="Semua foto yang tampil di halaman Galeri dikelola dari sini. Tambahkan foto baru, isi keterangannya, ubah metadata, atau hapus foto yang tidak diperlukan."><div className="dashboard-gallery-manager"><div className="dashboard-gallery-toolbar"><span>{galleryAssets.length} foto tersimpan</span><div><button type="button" className="button-primary" onClick={openAddGallery}>Tambah foto</button><Link href="/galeri" className="button-secondary">Buka gallery publik <ArrowUpRight size={15} /></Link></div></div>{galleryAssets.length > 0 ? <div className="dashboard-gallery-grid">{galleryAssets.map((asset) => <article key={asset.id} className={`dashboard-gallery-card ${editingGalleryId === asset.id ? 'is-editing' : ''}`}><img src={asset.url} alt={asset.alt} /><div className="dashboard-gallery-card-copy"><span>{asset.category}</span><strong>{asset.title}</strong><small>{asset.place}</small><p>{asset.note || 'Belum ada keterangan.'}</p></div><div className="dashboard-gallery-card-actions"><button type="button" onClick={() => editGalleryAsset(asset)}>Edit keterangan</button><button type="button" onClick={() => void removeGalleryAsset(asset)}>Hapus</button></div></article>)}</div> : <div className="dashboard-gallery-empty">Belum ada foto gallery.</div>}{galleryModal && <div className="dashboard-modal-backdrop" role="dialog" aria-modal="true" aria-label={galleryModal === 'edit' ? 'Edit keterangan foto' : 'Tambah foto gallery'} onClick={closeGalleryModal}><div className="dashboard-gallery-modal" onClick={(event) => event.stopPropagation()}><div className="dashboard-gallery-modal-heading"><div><span className="eyebrow">{galleryModal === 'edit' ? 'Edit foto terpilih' : 'Tambah foto baru'}</span><strong>{galleryModal === 'edit' ? 'Perbarui keterangan foto' : 'Tambahkan cerita pada foto'}</strong></div><button type="button" onClick={closeGalleryModal} aria-label="Tutup modal">Ã—</button></div>{galleryModal === 'add' && <label className="dashboard-file-button">Pilih foto gallery<input type="file" accept="image/*" onChange={(event) => { setGalleryFile(event.target.files?.[0] ?? null); setAssetStatus(''); }} /></label>}<div className="dashboard-gallery-fields"><label>Judul foto<input value={galleryForm.title} onChange={(event) => setGalleryForm((form) => ({ ...form, title: event.target.value }))} placeholder="Contoh, Lebaran bersama" /></label><label>Kategori<input value={galleryForm.category} onChange={(event) => setGalleryForm((form) => ({ ...form, category: event.target.value }))} placeholder="Keluarga" /></label><label>Lokasi atau tahun<input value={galleryForm.place} onChange={(event) => setGalleryForm((form) => ({ ...form, place: event.target.value }))} placeholder="Yogyakarta Â· 1992" /></label><label className="full">Keterangan foto<textarea value={galleryForm.note} onChange={(event) => setGalleryForm((form) => ({ ...form, note: event.target.value }))} placeholder="Ceritakan momen pada foto ini" rows={4} /></label></div><div className="dashboard-gallery-modal-actions"><button type="button" className="button-secondary" onClick={closeGalleryModal}>Batal</button>{galleryModal === 'edit' ? <button type="button" className="button-primary" disabled={uploading} onClick={() => void saveGalleryDetails()}>Simpan keterangan</button> : <button type="button" className="button-primary" disabled={!galleryFile || uploading} onClick={() => void uploadAsset('gallery', galleryFile)}>{uploading ? 'Mengunggahâ€¦' : 'Tambah foto ke gallery'}</button>}</div>{assetStatus && <p className="dashboard-asset-status">{assetStatus}</p>}</div></div>}</div></DashboardPanel>}
        {active === 'history' && <DashboardPanel eyebrow="Jejak arsip" title="Riwayat perubahan" copy="Pantau perubahan anggota, relasi, profil, dan pembaruan arsip langsung dari dashboard editor."><div className="dashboard-history-feed">{activityLogs.length === 0 ? <div className="dashboard-history-empty"><History size={20} /><strong>Belum ada aktivitas tersimpan.</strong><span>Perubahan pada data keluarga akan muncul di sini.</span></div> : activityLogs.map((activity) => <article className="dashboard-history-item" key={activity.id}><div className="dashboard-history-icon"><History size={15} /></div><div className="dashboard-history-copy"><strong>{activityLabels[activity.action_type] ?? activity.action_type.replaceAll('_', ' ')}</strong><span>{activity.entity_id ? memberNames[activity.entity_id] ?? 'Data keluarga' : 'Data keluarga'}</span></div><time>{new Date(activity.created_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</time></article>)}</div></DashboardPanel>}
      </div>
    </section>
  </main>;
}

function DashboardPanel({ eyebrow, title, copy, children }: { eyebrow: string; title: string; copy: string; children: ReactNode }) {
  return <section className="dashboard-panel"><div className="dashboard-panel-head"><span className="eyebrow">{eyebrow}</span><h2 className="serif">{title}</h2><p>{copy}</p></div>{children}</section>;
}

