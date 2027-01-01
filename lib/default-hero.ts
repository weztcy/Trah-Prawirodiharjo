export type HeroSlide = {
  id: string;
  src: string;
  alt: string;
  eyebrow: string;
  title: string;
  caption: string;
  path?: string;
  name?: string;
};

export const defaultHeroSlides: HeroSlide[] = [
  { id: 'hero-01', src: '/assets/hero/hero-01.jpg', alt: 'Album foto keluarga hitam putih yang sedang dibuka', eyebrow: 'Jejak yang disimpan', title: 'Cerita lama, makna baru.', caption: 'Ruang untuk nama, wajah, dan kenangan yang terus diwariskan.', name: 'hero-01.jpg' },
  { id: 'hero-02', src: '/assets/hero/hero-02.jpg', alt: 'Keluarga besar berpose bersama di tangga', eyebrow: 'Ruang bersama', title: 'Satu keluarga, banyak cerita.', caption: 'Setiap generasi memiliki tempat dalam arsip yang sama.', name: 'hero-02.jpg' },
  { id: 'hero-03', src: '/assets/hero/hero-03.jpg', alt: 'Keluarga tersenyum dalam potret kebersamaan', eyebrow: 'Warisan yang hidup', title: 'Akar yang menghubungkan.', caption: 'Peta keluarga yang tumbuh bersama ingatan orang-orang di dalamnya.', name: 'hero-03.jpg' },
];
