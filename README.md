# Trah Prawirodiharjo

Arsip silsilah keluarga digital dengan peta keluarga interaktif, mode demo lokal, dan integrasi Supabase.

## Menjalankan aplikasi

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`. Tanpa kredensial Supabase aplikasi berjalan dalam **mode demo lokal**. Penanda mode demo selalu tampil dan perubahan disimpan di `localStorage`.

Halaman `/auth` menyediakan akses passwordless melalui Supabase Auth ketika environment Supabase tersedia. Rute silsilah, direktori, dan riwayat dilindungi middleware saat mode Supabase aktif.

## Perintah pengembangan

```bash
npm run typecheck
npm test
npm run test:e2e
npm run seed
npm run build
```

`npm run seed` membuat dan memvalidasi dataset simulasi deterministik lima generasi. Dataset memiliki satu pasangan akar dengan tepat sembilan anak, nama unik setelah normalisasi Unicode, dan aturan nama akhir generasi yang ditentukan. Jika `NEXT_PUBLIC_SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` tersedia, script akan memasukkan data yang ditandai `is_simulation = true`. Tambahkan `--replace-demo` untuk menghapus seed simulasi lama sebelum insert. Tanpa flag tersebut, script tidak menghapus data apa pun.

## Supabase

1. Salin `.env.example` menjadi `.env.local`.
2. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Jalankan `supabase/migrations/001_initial.sql` pada project Supabase.
4. Aktifkan Supabase Auth sesuai kebutuhan keluarga. RLS pada migration membatasi akses tulis dan baca untuk pengguna terautentikasi.
5. Bucket `family-photos` dibuat oleh migration untuk foto profil privat.

Integrasi browser/server client tersedia di `lib/supabase`. API `/api/family` memuat data relational, `/api/family/mutation` menjalankan CRUD dan RPC transactional, dan `/api/activity` memuat riwayat. Kredensial service role tidak pernah dipakai di frontend. `use-family-sync.ts` memasang subscription Supabase Realtime dan menghidrasi ulang data saat perubahan masuk.

## Arsitektur layout

`lib/layout-engine.ts` menghitung posisi mulai dari root family unit. Setiap unit mengukur lebar subtree anak secara rekursif, menempatkan pasangan berdampingan, membuat junction helper, lalu membuat rail dan konektor vertikal hanya untuk anak langsung unit tersebut. Person node tetap satu per identitas. React Flow menangani viewport, pan, zoom, minimap, dan handle aktual.

## Catatan keputusan dan batasan

- Demo mode sengaja menjadi fallback yang jelas ketika Supabase belum tersedia.
- Upload foto dan subscription Realtime sudah memiliki fondasi schema/storage dan dapat diaktifkan setelah environment Supabase tersedia. Lingkungan ini tidak memiliki kredensial Supabase sehingga koneksi database nyata belum diklaim teruji.
- Dataset demo memakai avatar SVG lokal yang deterministik, sehingga mode demo tidak bergantung pada layanan avatar eksternal. Pada deployment privat, foto dapat diganti melalui Supabase Storage.

