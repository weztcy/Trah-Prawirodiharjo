import type { SupabaseClient } from '@supabase/supabase-js';
import { createSupabaseServiceRoleClient } from '@/lib/supabase/server';
import { defaultGalleryItems } from '@/lib/default-gallery';
import { defaultHeroSlides, type HeroSlide } from '@/lib/default-hero';
import { isSupabaseConfigured, supabaseServiceRoleKey } from '@/lib/supabase/env';

const bucket = 'family-photos';
const galleryManifestPath = 'site/gallery-manifest.json';
const heroManifestPath = 'site/hero-manifest.json';

export type SiteAsset = {
  id: string;
  path?: string;
  url: string;
  name: string;
  title: string;
  category: string;
  place: string;
  note: string;
  alt: string;
  updatedAt?: string;
};

type GalleryManifestItem = Omit<SiteAsset, 'url'> & { src?: string };

function defaultManifest() {
  return defaultGalleryItems.map((item) => ({ ...item, name: item.title }));
}

function normalizeManifest(items: GalleryManifestItem[]) {
  return items.map((item) => {
    const localDefault = defaultGalleryItems.find((defaultItem) => defaultItem.id === item.id);
    return localDefault && !item.path ? { ...item, src: localDefault.src, alt: item.alt || localDefault.alt } : item;
  });
}

export async function loadGalleryManifest(client: SupabaseClient): Promise<GalleryManifestItem[]> {
  const { data, error } = await client.storage.from(bucket).download(galleryManifestPath);
  if (error || !data) return defaultManifest();
  try {
    const parsed = JSON.parse(await data.text()) as { items?: GalleryManifestItem[] };
    return Array.isArray(parsed.items) ? normalizeManifest(parsed.items) : defaultManifest();
  } catch {
    return defaultManifest();
  }
}

export async function saveGalleryManifest(client: SupabaseClient, items: GalleryManifestItem[]) {
  const payload = new Blob([JSON.stringify({ items }, null, 2)], { type: 'application/json' });
  const { error } = await client.storage.from(bucket).upload(galleryManifestPath, payload, { contentType: 'application/json', upsert: true });
  if (error) throw error;
}

export async function loadHeroManifest(client: SupabaseClient): Promise<HeroSlide[]> {
  const { data, error } = await client.storage.from(bucket).download(heroManifestPath);
  if (error || !data) return defaultHeroSlides;
  try {
    const parsed = JSON.parse(await data.text()) as { items?: HeroSlide[] };
    return Array.isArray(parsed.items) ? parsed.items : defaultHeroSlides;
  } catch {
    return defaultHeroSlides;
  }
}

export async function saveHeroManifest(client: SupabaseClient, items: HeroSlide[]) {
  const payload = new Blob([JSON.stringify({ items }, null, 2)], { type: 'application/json' });
  const { error } = await client.storage.from(bucket).upload(heroManifestPath, payload, { contentType: 'application/json', upsert: true });
  if (error) throw error;
}

export async function getSiteAssets() {
  if (!isSupabaseConfigured || !supabaseServiceRoleKey) {
    return { hero: null as SiteAsset | null, heroSlides: defaultHeroSlides, gallery: defaultManifest().map((item) => ({ ...item, url: item.src ?? '', name: item.name })) };
  }
  const client = createSupabaseServiceRoleClient();
  const [heroFiles, heroManifest, manifest] = await Promise.all([
    client.storage.from(bucket).list('site/hero', { limit: 20, sortBy: { column: 'updated_at', order: 'desc' } }),
    loadHeroManifest(client),
    loadGalleryManifest(client),
  ]);
  const heroFileRows = (heroFiles.data ?? []).filter((file) => file.name && !file.id?.startsWith('.'));
  const heroBySlot = new Map<number, { name: string; path: string; updatedAt?: string }>();
  heroFileRows.forEach((file) => {
    const slotMatch = file.name.match(/^slide-(\d)-/);
    const slot = slotMatch ? Number(slotMatch[1]) : 1;
    if (!heroBySlot.has(slot)) heroBySlot.set(slot, { name: file.name, path: `site/hero/${file.name}`, updatedAt: file.updated_at ?? undefined });
  });
  const storagePaths = [...Array.from(heroBySlot.values()).map((file) => file.path), ...manifest.flatMap((item) => item.path ? [item.path] : [])].filter(Boolean);
  const signed = storagePaths.length ? await client.storage.from(bucket).createSignedUrls(storagePaths, 3600) : { data: [] };
  const urlByPath = new Map((signed.data ?? []).map((item) => [item.path, item.signedUrl]));
  const heroSlides: HeroSlide[] = heroManifest.map((slide) => {
    const url = slide.path ? (urlByPath.get(slide.path) ?? undefined) : undefined;
    return url ? { ...slide, src: url } : slide;
  });
  heroBySlot.forEach((uploaded, slot) => {
    const slideIndex = heroSlides.findIndex((slide) => slide.id === `hero-0${slot}`);
    const url = urlByPath.get(uploaded.path);
    if (slideIndex >= 0 && url && !heroSlides[slideIndex].path) heroSlides[slideIndex] = { ...heroSlides[slideIndex], src: url, path: uploaded.path, name: uploaded.name };
  });
  const gallery = manifest.flatMap((item) => {
    const url = item.path ? urlByPath.get(item.path) : item.src;
    return url ? [{ ...item, url, name: item.name || item.title }] : [];
  });
  return {
    hero: heroSlides[0].path ? { id: heroSlides[0].id, path: heroSlides[0].path, url: heroSlides[0].src, name: heroSlides[0].name ?? '', title: heroSlides[0].title, category: 'Hero', place: 'Landing page', note: heroSlides[0].caption, alt: heroSlides[0].alt } : null,
    heroSlides,
    gallery,
  };
}

export { bucket as siteAssetsBucket, galleryManifestPath, heroManifestPath };
