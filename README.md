# Trah Prawirodiharjo

Arsip silsilah keluarga digital dengan peta keluarga interaktif dan integrasi Supabase.

## Menjalankan aplikasi

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`. Halaman `/silsilah` dapat dibaca publik. Password editor diperlukan untuk menambah anggota, memperbarui hubungan, mengunggah foto, dan membuka direktori atau riwayat.

Halaman `/auth` hanya berisi akses password editor. Tidak ada undangan email atau username keluarga.

## Perintah pengembangan

```bash
npm run typecheck
npm test
npm run test:e2e
npm run seed
npm run build
```

`npm run seed` hanya tersedia sebagai utilitas pengujian lokal. Script ini membuat dataset simulasi yang ditandai `is_simulation = true` dan tidak dijalankan oleh deployment.

## Supabase

1. Salin `.env.example` menjadi `.env.local`.
2. Isi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, dan `SUPABASE_SERVICE_ROLE_KEY`.
3. Isi `FAMILY_EDIT_PASSWORD` dengan password editor keluarga.
4. Isi `FAMILY_EDIT_SECRET` dengan string acak panjang untuk menandatangani sesi editor.
5. Jalankan `supabase/migrations/001_initial.sql` pada project Supabase.
6. Bucket `family-photos` dibuat oleh migration untuk foto profil.

API `/api/family` membaca peta publik melalui service role server. Endpoint mutasi, upload foto, dan riwayat memeriksa sesi password editor. Kredensial service role tidak pernah dikirim ke browser.

## Arsitektur layout

`lib/layout-engine.ts` menghitung posisi mulai dari root family unit. Setiap unit mengukur lebar subtree anak secara rekursif, menempatkan pasangan berdampingan, membuat junction helper, lalu membuat rail dan konektor vertikal hanya untuk anak langsung unit tersebut. Person node tetap satu per identitas. React Flow menangani viewport, pan, zoom, minimap, dan handle aktual.

## Deployment Vercel

Isi lima environment variable pada Project Settings -> Environment Variables, lalu lakukan redeploy.

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `FAMILY_EDIT_PASSWORD`
- `FAMILY_EDIT_SECRET`
