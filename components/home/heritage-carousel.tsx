"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const slides = [
  {
    src: "https://images.unsplash.com/photo-1528569937393-ee892b976859?auto=format&fit=crop&fm=jpg&q=82&w=1600",
    alt: "Album foto keluarga hitam putih yang sedang dibuka",
    eyebrow: "Jejak yang disimpan",
    title: "Cerita lama, makna baru.",
    caption: "Ruang untuk nama, wajah, dan kenangan yang terus diwariskan.",
  },
  {
    src: "https://images.unsplash.com/photo-1790009336590-475a17727b40?auto=format&fit=crop&fm=jpg&q=82&w=1600",
    alt: "Keluarga besar berpose bersama di tangga",
    eyebrow: "Ruang bersama",
    title: "Satu keluarga, banyak cerita.",
    caption: "Setiap generasi memiliki tempat dalam arsip yang sama.",
  },
  {
    src: "https://images.unsplash.com/photo-1767617774446-5bb3ce40824d?auto=format&fit=crop&fm=jpg&q=82&w=1600",
    alt: "Keluarga tersenyum dalam potret kebersamaan",
    eyebrow: "Warisan yang hidup",
    title: "Akar yang menghubungkan.",
    caption: "Peta keluarga yang tumbuh bersama ingatan orang-orang di dalamnya.",
  },
];

export function HeritageCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSlide = slides[activeIndex];

  useEffect(() => {
    const timer = window.setInterval(() => setActiveIndex((index) => (index + 1) % slides.length), 6500);
    return () => window.clearInterval(timer);
  }, []);

  const showPrevious = () => setActiveIndex((index) => (index - 1 + slides.length) % slides.length);
  const showNext = () => setActiveIndex((index) => (index + 1) % slides.length);

  return (
    <section className="heritage-carousel" aria-label="Galeri visual keluarga">
      <div className="heritage-carousel-stage">
        {slides.map((slide, index) => (
          <img
            key={slide.src}
            className={`heritage-carousel-image ${index === activeIndex ? "active" : ""}`}
            src={slide.src}
            alt={slide.alt}
            loading={index === 0 ? "eager" : "lazy"}
          />
        ))}
        <div className="heritage-carousel-wash" />
        <div className="heritage-carousel-grain" />
        <div className="heritage-carousel-copy" aria-live="polite">
          <span>{activeSlide.eyebrow}</span>
          <h2>{activeSlide.title}</h2>
          <p>{activeSlide.caption}</p>
        </div>
        <div className="heritage-carousel-mark">Trah Prawirodiharjo <i /> Arsip keluarga</div>
        <div className="heritage-carousel-count">0{activeIndex + 1} <em>/</em> 0{slides.length}</div>
        <div className="heritage-carousel-controls">
          <button type="button" onClick={showPrevious} aria-label="Foto sebelumnya"><ChevronLeft size={16} /></button>
          <button type="button" onClick={showNext} aria-label="Foto berikutnya"><ChevronRight size={16} /></button>
        </div>
      </div>
      <div className="heritage-carousel-dots" role="tablist" aria-label="Pilih foto galeri">
        {slides.map((slide, index) => (
          <button
            key={slide.src}
            type="button"
            role="tab"
            aria-label={`Tampilkan foto ${index + 1}`}
            aria-selected={index === activeIndex}
            className={index === activeIndex ? "active" : ""}
            onClick={() => setActiveIndex(index)}
          />
        ))}
      </div>
    </section>
  );
}

