import { SiteHeader } from '@/components/layout/site-header';
import { FamilyGallery, type FamilyGalleryItem } from '@/components/about/family-gallery';
import { defaultGalleryItems } from '@/lib/default-gallery';
import { getSiteAssets } from '@/lib/site-assets';

export const dynamic = 'force-dynamic';

export default async function GalleryPage() {
  const remoteAssets = await getSiteAssets().catch(() => ({ hero: null, gallery: [] }));
  const items: FamilyGalleryItem[] = remoteAssets.gallery.length > 0 ? remoteAssets.gallery.map((asset) => ({ id: asset.id, title: asset.title, category: asset.category, place: asset.place, note: asset.note, src: asset.url, alt: asset.alt })) : defaultGalleryItems;
  return <><SiteHeader active="gallery" /><main className="page-wrap premium-page gallery-page"><section className="gallery-page-hero"><div><span className="eyebrow">Galeri keluarga</span><h1 className="serif">Potongan waktu yang ingin kita simpan.</h1><p>Kumpulan foto keluarga untuk mengisi ruang kenangan Trah Prawirodiharjo. Setiap gambar membuka cerita kecil tentang rumah, perjalanan, dan kebersamaan.</p></div><div className="gallery-page-note"><span>01 / {String(items.length).padStart(2, '0')}</span><strong>Ingatan tumbuh ketika dirawat bersama.</strong></div></section><FamilyGallery items={items} /></main><footer className="footer"><span>Trah Prawirodiharjo</span><span>Merawat akar, menyambung generasi.</span></footer></>;
}
