'use client';

/* eslint-disable @next/next/no-img-element */

import Link from 'next/link';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

export type FamilyGalleryItem = {
  id: string;
  src: string;
  alt: string;
  title: string;
  category: string;
  place: string;
  note: string;
};

type FamilyGalleryProps = { items: FamilyGalleryItem[] };

export function FamilyGallery({ items }: FamilyGalleryProps) {
  const filters = useMemo(() => ['Semua', ...Array.from(new Set(items.map((item) => item.category)))], [items]);
  const [filter, setFilter] = useState('Semua');
  const [selected, setSelected] = useState<number | null>(null);
  const visibleItems = useMemo(() => items.filter((item) => filter === 'Semua' || item.category === filter), [filter, items]);
  const activeItem = selected === null ? null : visibleItems[selected] ?? null;

  useEffect(() => {
    if (!activeItem) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelected(null);
      if (event.key === 'ArrowRight') setSelected((current) => current === null ? 0 : (current + 1) % visibleItems.length);
      if (event.key === 'ArrowLeft') setSelected((current) => current === null ? 0 : (current - 1 + visibleItems.length) % visibleItems.length);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeItem, visibleItems.length]);

  const moveSelection = (direction: 1 | -1) => {
    setSelected((current) => current === null ? 0 : (current + direction + visibleItems.length) % visibleItems.length);
  };

  return <section className="about-gallery-section" aria-labelledby="family-gallery-heading"><div className="about-gallery-head"><div><span className="eyebrow">Galeri keluarga</span><h2 id="family-gallery-heading" className="serif">Potongan waktu yang ingin kita simpan.</h2></div><p>Galeri ini mengambil foto profil yang sudah diunggah oleh anggota keluarga ke arsip privat.</p></div>{items.length === 0 ? <div className="about-gallery-empty"><span className="eyebrow">Belum ada foto</span><h3 className="serif">Galeri keluarga menunggu cerita pertama.</h3><p>Foto profil akan muncul di sini setelah anggota keluarga masuk dan mengunggahnya melalui peta silsilah.</p><Link href="/auth" className="button-secondary">Masuk ke arsip</Link></div> : <><div className="about-gallery-toolbar"><div className="about-gallery-filters" role="tablist" aria-label="Filter galeri">{filters.map((item) => <button key={item} type="button" role="tab" aria-selected={filter === item} className={filter === item ? 'is-active' : ''} onClick={() => { setFilter(item); setSelected(null); }}>{item}</button>)}</div><span className="about-gallery-count">{visibleItems.length.toString().padStart(2, '0')} foto</span></div><div className="about-gallery-grid">{visibleItems.map((item, index) => <button key={item.id} type="button" className={`gallery-card ${index === 0 ? 'gallery-card-featured' : ''}`} onClick={() => setSelected(index)} aria-label={`Buka ${item.title}`}><img src={item.src} alt={item.alt} loading={index < 2 ? 'eager' : 'lazy'} /><span className="gallery-card-shade" /><span className="gallery-card-topline"><span>{item.category}</span><span>Profil</span></span><span className="gallery-card-caption"><strong>{item.title}</strong><small>{item.place}</small></span><span className="gallery-card-open"><Maximize2 size={14} /></span></button>)}</div></>}{activeItem && <div className="gallery-lightbox" role="dialog" aria-modal="true" aria-label={activeItem.title} onClick={() => setSelected(null)}><div className="gallery-lightbox-card" onClick={(event) => event.stopPropagation()}><div className="gallery-lightbox-media"><img src={activeItem.src} alt={activeItem.alt} /><button type="button" className="gallery-lightbox-close" onClick={() => setSelected(null)} aria-label="Tutup galeri"><X size={18} /></button><button type="button" className="gallery-lightbox-nav gallery-lightbox-prev" onClick={() => moveSelection(-1)} aria-label="Foto sebelumnya"><ChevronLeft size={20} /></button><button type="button" className="gallery-lightbox-nav gallery-lightbox-next" onClick={() => moveSelection(1)} aria-label="Foto berikutnya"><ChevronRight size={20} /></button></div><div className="gallery-lightbox-info"><div><span className="eyebrow">{activeItem.category}</span><h3 className="serif">{activeItem.title}</h3></div><div><span>{activeItem.place}</span><p>{activeItem.note}</p></div></div></div></div>}</section>;
}
