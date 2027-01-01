"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { defaultHeroSlides, type HeroSlide } from '@/lib/default-hero';

export function HeritageCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(defaultHeroSlides);
  const visibleSlides = heroSlides;
  const activeSlide = visibleSlides[activeIndex] ?? visibleSlides[0];

  useEffect(() => {
    void fetch('/api/site-assets', { cache: 'no-store' }).then((response) => response.ok ? response.json() : null).then((body: { heroSlides?: HeroSlide[] } | null) => {
      if (body?.heroSlides?.length) setHeroSlides(body.heroSlides);
    }).catch(() => undefined);
    const timer = window.setInterval(() => setActiveIndex((index) => (index + 1) % visibleSlides.length), 6500);
    return () => window.clearInterval(timer);
  }, [visibleSlides.length]);

  const showPrevious = () => setActiveIndex((index) => (index - 1 + visibleSlides.length) % visibleSlides.length);
  const showNext = () => setActiveIndex((index) => (index + 1) % visibleSlides.length);

  return (
    <section className="heritage-carousel" aria-label="Galeri visual keluarga">
      <div className="heritage-carousel-stage">
        {visibleSlides.map((slide, index) => (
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
        <div className="heritage-carousel-count">0{activeIndex + 1} <em>/</em> 0{visibleSlides.length}</div>
        <div className="heritage-carousel-controls">
          <button type="button" onClick={showPrevious} aria-label="Foto sebelumnya"><ChevronLeft size={16} /></button>
          <button type="button" onClick={showNext} aria-label="Foto berikutnya"><ChevronRight size={16} /></button>
        </div>
      </div>
      <div className="heritage-carousel-dots" role="tablist" aria-label="Pilih foto galeri">
        {visibleSlides.map((slide, index) => (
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
