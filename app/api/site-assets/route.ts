import { NextResponse } from 'next/server';
import { hasEditorSession } from '@/lib/edit-auth';
import { createSupabaseServiceRoleClient } from '@/lib/supabase/server';
import { getSiteAssets, loadGalleryManifest, loadHeroManifest, saveGalleryManifest, saveHeroManifest, siteAssetsBucket } from '@/lib/site-assets';
import { defaultHeroSlides } from '@/lib/default-hero';
import { isSupabaseConfigured, supabaseServiceRoleKey } from '@/lib/supabase/env';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json(await getSiteAssets(), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return NextResponse.json({ hero: null, gallery: [], error: error instanceof Error ? error.message : 'Gagal membaca aset situs' }, { status: 200 });
  }
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured || !supabaseServiceRoleKey) return NextResponse.json({ error: 'Supabase server belum dikonfigurasi.' }, { status: 503 });
  if (!await hasEditorSession()) return NextResponse.json({ error: 'Password editor diperlukan' }, { status: 401 });
  try {
    const form = await request.formData();
    const kind = String(form.get('kind') ?? '');
    const file = form.get('file');
    if (!(file instanceof File) || !file.type.startsWith('image/')) return NextResponse.json({ error: 'File gambar wajib diisi.' }, { status: 400 });
    if (file.size > 12 * 1024 * 1024) return NextResponse.json({ error: 'Ukuran gambar maksimal 12 MB.' }, { status: 400 });
    if (kind !== 'hero' && kind !== 'gallery') return NextResponse.json({ error: 'Jenis aset tidak valid.' }, { status: 400 });
    const client = createSupabaseServiceRoleClient();
    const extension = file.name.split('.').pop()?.replace(/[^a-z0-9]/gi, '').toLowerCase() || 'jpg';
    const folder = kind === 'hero' ? 'site/hero' : 'site/gallery';
    const heroSlot = Math.min(3, Math.max(1, Number(form.get('slot') ?? 1) || 1));
    if (kind === 'hero') {
      const { data: oldFiles } = await client.storage.from(siteAssetsBucket).list(folder, { limit: 20 });
      const oldPaths = (oldFiles ?? []).filter((item) => item.name && (item.name.startsWith(`slide-${heroSlot}-`) || (heroSlot === 1 && item.name.startsWith('current-')))).map((item) => `${folder}/${item.name}`);
      if (oldPaths.length) await client.storage.from(siteAssetsBucket).remove(oldPaths);
    }
    const path = `${folder}/${kind === 'hero' ? `slide-${heroSlot}-${Date.now()}.${extension}` : `${Date.now()}-${crypto.randomUUID()}.${extension}`}`;
    const { error: uploadError } = await client.storage.from(siteAssetsBucket).upload(path, file, { contentType: file.type, upsert: false });
    if (uploadError) throw uploadError;
    if (kind === 'gallery') {
      const items = await loadGalleryManifest(client);
      items.push({ id: `gallery-${crypto.randomUUID()}`, path, name: file.name, title: String(form.get('title') ?? '').trim() || file.name.replace(/\.[^.]+$/, ''), category: String(form.get('category') ?? '').trim() || 'Unggahan keluarga', place: String(form.get('place') ?? '').trim() || 'Arsip digital', note: String(form.get('note') ?? '').trim(), alt: String(form.get('alt') ?? '').trim() || 'Foto keluarga Trah Prawirodiharjo' });
      await saveGalleryManifest(client, items);
    } else {
      const slides = await loadHeroManifest(client);
      const currentIndex = slides.findIndex((slide) => slide.id === `hero-0${heroSlot}`);
      const base = defaultHeroSlides[heroSlot - 1] ?? { id: `hero-0${heroSlot}`, src: '', alt: 'Foto hero Trah Prawirodiharjo', eyebrow: 'Ruang bersama', title: 'Cerita keluarga.', caption: '' };
      const replacement = { ...base, path, src: '', name: file.name, eyebrow: String(form.get('eyebrow') ?? base.eyebrow).trim() || base.eyebrow, title: String(form.get('title') ?? base.title).trim() || base.title, caption: String(form.get('caption') ?? base.caption).trim(), alt: String(form.get('alt') ?? base.alt).trim() || base.alt };
      if (currentIndex >= 0) slides[currentIndex] = replacement;
      else slides.splice(Math.min(heroSlot - 1, slides.length), 0, replacement);
      await saveHeroManifest(client, slides);
    }
    const { data: signed } = await client.storage.from(siteAssetsBucket).createSignedUrl(path, 3600);
    return NextResponse.json({ path, url: signed?.signedUrl ?? null });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Upload aset gagal' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!isSupabaseConfigured || !supabaseServiceRoleKey) return NextResponse.json({ error: 'Supabase server belum dikonfigurasi.' }, { status: 503 });
  if (!await hasEditorSession()) return NextResponse.json({ error: 'Password editor diperlukan' }, { status: 401 });
  try {
    const body = await request.json().catch(() => ({})) as { id?: string; path?: string };
    if (!body.id && !body.path) return NextResponse.json({ error: 'ID foto wajib diisi.' }, { status: 400 });
    const client = createSupabaseServiceRoleClient();
    if (body.id?.startsWith('hero-')) {
      const slides = await loadHeroManifest(client);
      if (slides.length <= 1) return NextResponse.json({ error: 'Minimal satu foto hero harus tersisa.' }, { status: 400 });
      const slide = slides.find((item) => item.id === body.id);
      if (!slide) return NextResponse.json({ error: 'Slide hero tidak ditemukan.' }, { status: 404 });
      await saveHeroManifest(client, slides.filter((item) => item.id !== body.id));
      if (slide.path) {
        const { error } = await client.storage.from(siteAssetsBucket).remove([slide.path]);
        if (error) throw error;
      }
      return NextResponse.json({ ok: true });
    }
    if (body.path?.startsWith('site/hero/')) {
      const { error } = await client.storage.from(siteAssetsBucket).remove([body.path]);
      if (error) throw error;
      return NextResponse.json({ ok: true });
    }
    const items = await loadGalleryManifest(client);
    const item = body.id ? items.find((entry) => entry.id === body.id) : items.find((entry) => entry.path === body.path);
    if (!item) return NextResponse.json({ error: 'Foto tidak ditemukan.' }, { status: 404 });
    await saveGalleryManifest(client, items.filter((entry) => entry.id !== item.id));
    if (item.path) {
      const { error } = await client.storage.from(siteAssetsBucket).remove([item.path]);
      if (error) throw error;
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Foto gagal dihapus' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!isSupabaseConfigured || !supabaseServiceRoleKey) return NextResponse.json({ error: 'Supabase server belum dikonfigurasi.' }, { status: 503 });
  if (!await hasEditorSession()) return NextResponse.json({ error: 'Password editor diperlukan' }, { status: 401 });
  try {
    const body = await request.json().catch(() => ({})) as { id?: string; title?: string; category?: string; place?: string; note?: string; alt?: string; eyebrow?: string; caption?: string };
    if (!body.id) return NextResponse.json({ error: 'ID foto wajib diisi.' }, { status: 400 });
    const client = createSupabaseServiceRoleClient();
    if (body.id.startsWith('hero-')) {
      const slides = await loadHeroManifest(client);
      const slide = slides.find((entry) => entry.id === body.id);
      if (!slide) return NextResponse.json({ error: 'Slide hero tidak ditemukan.' }, { status: 404 });
      slide.eyebrow = String(body.eyebrow ?? slide.eyebrow).trim() || slide.eyebrow;
      slide.title = String(body.title ?? slide.title).trim() || slide.title;
      slide.caption = String(body.caption ?? slide.caption).trim();
      slide.alt = String(body.alt ?? slide.alt).trim() || slide.alt;
      await saveHeroManifest(client, slides);
      return NextResponse.json({ ok: true, assets: await getSiteAssets() });
    }
    const items = await loadGalleryManifest(client);
    const item = items.find((entry) => entry.id === body.id);
    if (!item) return NextResponse.json({ error: 'Foto tidak ditemukan.' }, { status: 404 });
    item.title = String(body.title ?? item.title).trim() || item.title;
    item.category = String(body.category ?? item.category).trim() || item.category;
    item.place = String(body.place ?? item.place).trim() || item.place;
    item.note = String(body.note ?? item.note).trim();
    item.alt = String(body.alt ?? item.alt).trim() || item.alt;
    await saveGalleryManifest(client, items);
    return NextResponse.json({ ok: true, assets: await getSiteAssets() });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Keterangan foto gagal disimpan' }, { status: 500 });
  }
}
