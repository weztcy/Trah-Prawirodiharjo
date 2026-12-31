# MASTER PROMPT â€” TRAH PRAWIRODIHARDJO

## 1. Role & Objective

Bertindaklah sebagai Senior Full Stack Developer, Software Architect, Database Engineer, dan UI/UX Designer yang berpengalaman dalam membangun aplikasi berbasis interactive graph dan hierarchical data visualization.

Bangun sebuah website family tree dengan nama **Trah Prawirodiharjo**, sebuah platform silsilah keluarga digital yang bersifat personal, kolaboratif, nonkomersial, modern, dan memiliki desain premium.

Website ini bertujuan untuk mendokumentasikan silsilah keluarga lintas generasi, menjaga sejarah keluarga, serta memberikan kesempatan kepada seluruh anggota keluarga untuk berkontribusi dalam melengkapi informasi silsilah secara mandiri.

Saya tidak ingin mengumpulkan seluruh data keluarga terlebih dahulu. Website harus langsung dapat digunakan dan anggota keluarga dapat menambah, mengubah, serta menghapus data anggota keluarga secara langsung dari visualisasi family tree.

Kerjakan proyek ini secara menyeluruh sampai menjadi aplikasi yang benar-benar berfungsi, bukan sekadar prototype, mockup, atau static website.

## 2. Technology Stack

Gunakan teknologi berikut:

- Next.js dengan App Router.
- TypeScript dengan strict mode.
- Tailwind CSS.
- Supabase PostgreSQL sebagai database.
- Supabase Storage untuk penyimpanan foto anggota keluarga.
- Supabase Realtime untuk sinkronisasi perubahan data.
- Supabase Authentication untuk akses keluarga jika diperlukan.
- React Flow (`@xyflow/react`) sebagai interactive graph engine.
- ELK.js (`elkjs`) sebagai pendukung hierarchical layout dan edge routing.
- Zustand untuk pengelolaan state interaktif.
- React Hook Form dan Zod untuk form dan validasi.
- shadcn/ui sebagai dasar komponen antarmuka.
- Lucide React untuk ikon.
- Framer Motion untuk animasi antarmuka yang halus.

Gunakan versi stabil yang saling kompatibel.

Website nantinya akan di-deploy ke Vercel, tetapi untuk tahap ini abaikan proses deployment. Fokus pada pengembangan, pengujian, dan penyelesaian seluruh fungsi aplikasi di lingkungan lokal.

Pastikan arsitektur aplikasi sudah kompatibel dengan Vercel.

## 3. Project Identity

- Project Name: Trah Prawirodiharjo
- Application Type: Collaborative Digital Family Tree
- Language: Bahasa Indonesia
- Target User: Seluruh anggota keluarga Prawirodiharjo
- Purpose: Personal, family heritage, non-commercial
- Tagline: Merawat Akar, Menyambung Generasi.

Website harus terasa seperti arsip keluarga digital yang eksklusif, hangat, elegan, dan memiliki nilai sejarah.

Hindari tampilan yang menyerupai dashboard administrasi perusahaan, aplikasi SaaS generik, atau website template biasa.

## 4. Design Direction

Gunakan konsep desain **Premium Modern Heritage**, yaitu perpaduan antara desain editorial modern, kehangatan keluarga, dan nuansa sejarah lintas generasi.

### Color Palette

Gunakan palet warna berikut sebagai dasar desain:

| Color | HEX | Usage |
|---|---|---|
| Deep Forest Green | #173D32 | Primary brand |
| Dark Emerald | #102C24 | Dark accent |
| Warm Ivory | #FAF8F3 | Main background |
| Soft Cream | #F0EBE2 | Secondary background |
| Muted Gold | #B89B63 | Premium accent |
| Charcoal | #242824 | Primary text |
| Warm Grey | #817F76 | Secondary text |
| Sage Green | #A8B8A4 | Supporting accent |

Gunakan warna emas secara proporsional dan hindari penggunaan ornamen berlebihan.

### Typography

- Heading: Playfair Display atau Cormorant Garamond.
- Body: Plus Jakarta Sans atau Inter.
- Gunakan font serif untuk memperkuat kesan heritage.
- Gunakan font sans-serif untuk menjaga keterbacaan antarmuka.

### Visual Characteristics

- Elegant typography.
- Generous whitespace.
- Subtle shadows.
- Thin borders.
- Refined rounded corners.
- Minimalist premium components.
- Smooth micro-interactions.
- Subtle paper-like texture jika diperlukan.
- Clean editorial layout.
- Consistent visual hierarchy.
- Responsive design.

Hindari gradient berlebihan, glassmorphism berlebihan, warna neon, animasi yang mengganggu, dan tampilan yang terlalu ramai.

## 5. Website Structure

Buat struktur halaman berikut:

### 5.1 Beranda

Halaman utama yang memperkenalkan Trah Prawirodiharjo.

Komponen:

- Logo atau wordmark Trah Prawirodiharjo.
- Navigation bar.
- Hero section dengan desain editorial premium.
- Judul utama: "Merawat Akar, Menyambung Generasi."
- Deskripsi singkat mengenai tujuan website.
- Tombol "Jelajahi Silsilah Keluarga".
- Ringkasan jumlah anggota keluarga.
- Jumlah generasi.
- Jumlah pasangan.
- Jumlah cabang keluarga.
- Preview family tree.
- Bagian ajakan melengkapi silsilah keluarga.
- Footer minimalis.

Seluruh statistik harus berasal dari database dan diperbarui secara dinamis.

### 5.2 Silsilah Keluarga

Halaman ini merupakan fitur utama aplikasi.

Gunakan area visualisasi family tree berukuran luas dengan konsep infinite canvas.

Family tree harus menjadi fokus utama halaman, bukan sekadar komponen kecil di dalam dashboard.

### 5.3 Direktori Keluarga

Menampilkan seluruh anggota keluarga dalam bentuk grid atau list.

Fitur:

- Pencarian nama.
- Filter generasi.
- Filter cabang keluarga.
- Filter status hidup atau wafat.
- Pengurutan nama.
- Foto profil.
- Akses detail anggota.
- Tombol menuju posisi anggota pada family tree.

### 5.4 Tentang Trah

Halaman sederhana yang berisi informasi mengenai keluarga Prawirodiharjo dan tujuan dokumentasi silsilah keluarga.

Gunakan konten placeholder yang dapat diperbarui kemudian. Jangan mengarang sejarah keluarga sebagai fakta.

## 6. Core Feature â€” Interactive Family Tree

Bangun family tree yang benar-benar interaktif, dinamis, scalable, dan berbasis relational data.

Jangan membuat family tree menggunakan:

- Gambar statis.
- SVG statis yang digambar manual.
- Hardcoded coordinates.
- Absolute positioning yang ditentukan satu per satu.
- Garis konektor yang tidak terikat pada node.
- Layout yang hanya berfungsi untuk dummy data tertentu.

Gunakan graph engine yang mendukung node, edge, viewport, dan dynamic layout.

### 6.1 Hierarchical Structure

Family tree menggunakan orientasi Top to Bottom.

Generasi pertama berada di bagian paling atas, dilanjutkan generasi kedua, ketiga, keempat, kelima, dan seterusnya.

Ketentuan:

- Generasi pertama hanya memiliki satu pasangan utama.
- Pasangan generasi pertama memiliki sembilan anak kandung.
- Setiap anak dapat memiliki pasangan.
- Setiap pasangan dapat memiliki keturunan.
- Setiap keturunan dapat memiliki pasangan dan keturunan berikutnya.
- Jumlah anak pada setiap keluarga tidak dibatasi.
- Jumlah generasi tidak dibatasi.
- Seluruh hierarki generasi harus diturunkan secara rekursif dari root family unit hingga leaf family unit.
- Anggota yang belum menikah tetap dapat ditampilkan.
- Anggota yang belum memiliki anak tetap dapat ditampilkan.
- Pasangan ditempatkan sejajar dengan anggota keluarga yang dinikahinya.
- Semua anggota dalam generasi yang sama memiliki posisi vertikal yang sejajar.

### 6.2 Family Unit Architecture

Jangan memperlakukan seluruh hubungan keluarga sebagai parent-child graph sederhana.

Gunakan pendekatan **Family Unit / Union Node Architecture**.

Setiap anggota keluarga merupakan individual person node.

Setiap hubungan pasangan memiliki sebuah union node atau marriage junction yang menghubungkan kedua pasangan dan anak-anak mereka.

Contoh struktur konseptual:

```text
     [Ayah] â”€â”€â”€â”€â”€â”€â”€ [Ibu]
              â”‚
        Family Junction
              â”‚
      â”Œâ”€â”€â”€â”€â”€â”€â”€â”¼â”€â”€â”€â”€â”€â”€â”€â”
      â”‚       â”‚       â”‚
   [Anak 1] [Anak 2] [Anak 3]
```

Ketika Anak 1 menikah:

```text
 [Anak 1] â”€â”€â”€â”€â”€ [Pasangan Anak 1]
             â”‚
       Family Junction
             â”‚
       â”Œâ”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”
       â”‚           â”‚
   [Cucu 1]    [Cucu 2]
```

Union node dapat berupa invisible atau transparent helper node yang digunakan untuk kebutuhan layout dan konektor.

Jangan menampilkan union node sebagai card anggota keluarga.

Anak harus terhubung dengan family junction milik orang tuanya masing-masing, bukan dengan pasangan atau cabang keluarga lain.

Arsitektur ini harus mampu mendukung pernikahan lebih dari satu apabila diperlukan pada masa mendatang, tanpa menduplikasi identitas seseorang di database.

### 6.3 Recursive Family-Unit Tree Invariant

Seluruh hierarki wajib dibangun sebagai **recursive tree of family units**. Root family unit menjadi pangkal traversal, lalu setiap family unit menghitung dan merender subtree keturunannya sendiri secara rekursif sampai leaf. Jangan membangun satu rail, satu junction, atau satu daftar parent-child global untuk seluruh generasi.

Aturan struktur yang wajib dipenuhi:

- Satu family unit merepresentasikan satu hubungan pasangan dan menjadi satu-satunya parent gateway bagi anak-anak dari hubungan tersebut.
- Setiap anak memiliki tepat satu koneksi parent-child menuju family junction milik orang tuanya. Jika kedua orang tua adalah pasangan, keduanya direpresentasikan oleh satu family unit dan satu junction yang sama.
- Anak tidak boleh terhubung langsung ke person node lain, ke sibling, ke pasangan sibling, atau ke junction family unit lain.
- Person node boleh menjadi anak pada satu family unit dan menjadi pasangan pada family unit lain tanpa membuat salinan identitas person node.
- Pernikahan baru pada seorang anak selalu membuat family junction baru untuk anak tersebut dan pasangannya. Junction baru itu menjadi root subtree anak-anak mereka.
- Family unit tanpa anak tetap menjadi leaf yang valid dan tidak membuat rail kosong.
- Jika sebuah person memiliki lebih dari satu hubungan pasangan, setiap hubungan memakai junction dan subtree anak yang terpisah. Anak tetap terikat hanya pada family unit orang tuanya sendiri.

Model rekursif minimum yang harus dipenuhi layout engine:

```typescript
type FamilyUnitSubtree = {
  familyUnitId: string;
  partners: string[];
  children: FamilyUnitChild[];
  subtreeWidth: number;
};

type FamilyUnitChild = {
  personId: string;
  parentFamilyUnitId: string;
  nestedFamilyUnitIds: string[];
};

function layoutFamilyUnit(unit: FamilyUnitSubtree, originX: number, generation: number): LayoutResult {
  // 1. Layout setiap nested family unit milik anak secara rekursif.
  // 2. Hitung lebar subtree dari hasil anak dan sibling gap.
  // 3. Posisikan pasangan sejajar dan junction tepat di tengahnya.
  // 4. Buat rail hanya dari anak paling kiri sampai anak paling kanan unit ini.
  // 5. Turunkan satu konektor dari rail unit ini ke masing-masing anak.
  // 6. Kembalikan hasil bersama subtreeWidth untuk parent yang memanggilnya.
}
```

`layoutFamilyUnit` harus menjadi satu-satunya jalur pembentukan posisi dan konektor parent-child. Urutan array, posisi manual, atau rail generasi global tidak boleh menjadi sumber hubungan.

## 7. Family Tree Layout Engine

Bagian ini merupakan prioritas teknis tertinggi.

Implementasikan custom family-aware hierarchical layout dengan dukungan ELK.js dan React Flow.

Jangan mengandalkan default tree layout tanpa penyesuaian terhadap hubungan pasangan dan family unit.

### Layout Requirements

1. Generasi yang sama berada pada horizontal baseline yang sama.
2. Pasangan ditempatkan berdampingan.
3. Anak-anak dari satu pasangan dikelompokkan dalam subtree yang sama.
4. Subtree dari keluarga berbeda tidak boleh saling bertumpuk.
5. Parent family unit ditempatkan secara proporsional terhadap kelompok keturunannya.
6. Jarak antaranggota dan antarkeluarga dihitung secara otomatis.
7. Lebar subtree dihitung secara rekursif berdasarkan jumlah keturunan.
8. Cabang keluarga yang besar mendapatkan ruang lebih luas.
9. Cabang keluarga kecil tidak menyebabkan whitespace berlebihan.
10. Tidak boleh terjadi node overlap.
11. Konektor tidak boleh menembus card anggota keluarga.
12. Minimalkan edge crossing dan hindari crossing pada struktur keluarga standar.
13. Layout harus dapat dihitung ulang ketika anggota ditambahkan, diedit, atau dihapus.
14. Posisi node harus berasal dari hasil perhitungan layout engine.
15. Layout harus deterministik untuk struktur data yang sama.
16. Perhitungan subtree harus dimulai dari root family unit dan memanggil layout family unit anak secara rekursif sampai seluruh leaf selesai.
17. Setiap family unit memiliki ruang horizontal sendiri. Rail sibling hanya membentang di antara proyeksi anak-anak langsung unit tersebut.
18. Junction harus berada tepat pada titik tengah geometris pasangan dan satu garis vertikal harus turun dari junction itu.
19. Tidak boleh ada rail atau garis horizontal yang melintasi family unit lain, sibling subtree lain, atau generasi yang tidak menjadi anak langsung unit tersebut.
20. Semua person node pada generasi yang sama berada pada baseline vertikal yang sama, termasuk pasangan yang tampil pada generasi tersebut.
21. Subtree width parent harus mencakup seluruh subtree anak secara rekursif, sehingga family unit parent diposisikan terhadap kelompok keturunannya tanpa overlap.

Gunakan family unit grouping, rank constraints, subtree width calculation, sibling ordering, dan orthogonal edge routing.

Jika ELK.js tidak dapat memenuhi seluruh aturan family tree, implementasikan custom layout algorithm untuk family unit positioning dan gunakan ELK.js sebagai pendukung routing atau layout tertentu.

Jangan memaksakan penggunaan library apabila hasil visualisasinya tidak memenuhi ketentuan.

### Dynamic Spacing

Sediakan konfigurasi layout terpusat, misalnya:

```typescript
const layoutConfig = {
  nodeWidth: 144,
  nodeHeight: 156,
  spouseGap: 28,
  siblingGap: 48,
  familyGap: 96,
  generationGap: 120,
};
```

Nilai tersebut merupakan nilai awal yang dapat disesuaikan berdasarkan hasil pengujian.

## 8. Dynamic Connector System

Seluruh konektor harus terhubung secara aktual dengan node dan handle milik React Flow.

Gunakan custom edges dan handles yang sesuai dengan struktur hubungan keluarga.

### Marriage Connector

- Garis horizontal yang menghubungkan dua pasangan.
- Titik tengah hubungan menjadi junction untuk keturunan.
- Posisi junction mengikuti posisi kedua pasangan.
- Gunakan style garis yang sederhana dan elegan.

### Parent-Child Connector

- Garis vertikal dari family junction.
- Satu rail horizontal yang hanya membentang dari anak paling kiri sampai anak paling kanan milik family junction tersebut.
- Garis vertikal menuju masing-masing anak.
- Rail dan garis turun wajib dibuat ulang untuk setiap family unit secara rekursif. Rail tidak boleh dipakai bersama oleh dua family unit.
- Menggunakan orthogonal routing dengan rounded corners yang halus.
- Tidak boleh menghubungkan anak ke family unit yang salah atau membuat satu anak memiliki koneksi parent dari beberapa family unit.

### Dynamic Behavior

Konektor harus:

- Mengikuti posisi node secara real-time.
- Tetap terhubung ketika canvas digeser.
- Tetap terhubung ketika zoom berubah.
- Tetap terhubung ketika node dipindahkan.
- Diperbarui ketika ukuran card berubah.
- Diperbarui ketika struktur keluarga berubah.
- Diperbarui ketika layout dihitung ulang.
- Tidak terputus saat viewport berubah.
- Tidak menembus card anggota keluarga.

Apabila helper junction node digunakan, perbarui posisinya berdasarkan posisi pasangan dan child group yang terkait. Child group tersebut hanya boleh berisi anak langsung dari family unit pemilik junction, bukan seluruh keturunan pada generasi yang sama.

Jangan menggunakan garis yang hanya benar pada posisi awal rendering.

## 9. Family Tree Node Design

Card pada family tree hanya boleh menampilkan:

- Foto anggota keluarga.
- Nama anggota keluarga.

Jangan menampilkan tanggal lahir, alamat, pekerjaan, nomor telepon, biografi, atau informasi tambahan lainnya pada card utama.

Tujuannya adalah menjaga family tree tetap bersih dan mudah dibaca meskipun memiliki ratusan anggota.

### Card Style

- Compact portrait card.
- Foto profil berbentuk lingkaran atau rounded portrait.
- Nama ditampilkan di bawah foto.
- Background ivory atau putih.
- Border tipis.
- Shadow sangat halus.
- Ukuran card konsisten.
- Hover effect yang elegan.
- Selected state dengan outline forest green atau muted gold.
- Fallback avatar ketika foto belum tersedia.

Nama panjang harus ditangani dengan baik tanpa merusak layout.

Ketika pengguna mengarahkan cursor atau memilih card, tampilkan contextual action menu tanpa membuat card utama menjadi ramai.

## 10. Member Detail

Ketika card anggota keluarga diklik, tampilkan detail anggota dalam bentuk side panel atau drawer.

Untuk perangkat mobile, gunakan bottom sheet atau full-screen dialog yang responsif.

Informasi yang dapat ditampilkan:

- Foto profil.
- Nama lengkap.
- Nama panggilan.
- Jenis kelamin.
- Generasi.
- Tanggal lahir.
- Tempat lahir.
- Status hidup atau wafat.
- Tanggal wafat jika tersedia.
- Domisili.
- Pekerjaan.
- Biografi singkat.
- Nama orang tua.
- Nama pasangan.
- Daftar anak.
- Daftar saudara kandung.

Hanya nama yang wajib diisi. Informasi lainnya bersifat opsional.

Jangan memaksa anggota keluarga mengisi seluruh informasi pribadi.

Sediakan contextual action menu pada card anggota di family tree:

- Edit Profil.
- Tambah Pasangan.
- Tambah Anak.
- Hapus Anggota.
- Fokus pada Anggota Ini.

Jangan menyediakan tombol global, halaman terpisah, atau toolbar khusus untuk menambah anggota.

## 11. Collaborative Editing

Seluruh anggota keluarga yang memiliki akses ke website harus memiliki hak yang sama untuk menambah pasangan atau anak, mengedit, dan menghapus anggota keluarga.

Tidak diperlukan hierarki role admin, editor, atau viewer untuk penggunaan utama.

Semua operasi harus dapat dilakukan langsung dari family tree.

### Add Member dari Family Tree

Pengguna hanya dapat menambahkan anggota melalui contextual action menu pada card person di family tree. Tidak boleh ada alur tambah anggota yang dimulai dari luar card.

Pengguna dapat:

- Menambahkan pasangan dari card person mana pun.
- Menambahkan anak dari card suami atau istri yang sudah memiliki pasangan.
- Menambahkan foto profil.
- Melengkapi informasi anggota.

`Tambah Pasangan` harus tersedia pada setiap card person. Aksi tersebut membuat family unit baru untuk person yang dipilih dan pasangan barunya, sesuai dukungan pernikahan lebih dari satu.

`Tambah Anak` hanya boleh tersedia jika person pada card merupakan anggota family unit dengan pasangan lengkap yang terdiri dari dua orang. Setelah dua orang berpasangan, aksi tersebut boleh dijalankan dari card suami maupun card istri dan anak harus dimasukkan ke family unit yang sama.

Card person yang belum memiliki pasangan tidak boleh menampilkan atau mengeksekusi aksi `Tambah Anak`. Sistem harus menolak request yang tidak memenuhi syarat tersebut pada UI dan validasi server.

Jangan meminta pengguna memasukkan ID database secara manual.

Gunakan relationship context dari node yang sedang dipilih.

### Edit Member

Pengguna dapat:

- Mengubah nama.
- Mengganti foto.
- Mengubah informasi profil.
- Memperbaiki hubungan orang tua.
- Memperbaiki hubungan pasangan.
- Memperbaiki hubungan anak.

Perubahan harus tersimpan ke Supabase dan langsung tercermin pada family tree.

### Delete Member

Pengguna dapat menghapus anggota keluarga dari family tree.

Namun, untuk menghindari kehilangan data secara tidak sengaja:

- Gunakan confirmation dialog.
- Tampilkan dampak penghapusan terhadap hubungan keluarga.
- Hapus data secara permanen dalam transaction database.
- Setelah konfirmasi berhasil, person card langsung hilang dari family tree dan tidak memiliki mekanisme pemulihan di aplikasi.
- Jangan otomatis menghapus seluruh keturunan.
- Jangan menghapus pasangan secara otomatis.
- Berikan pilihan penanganan hubungan yang terdampak.
- Pastikan tidak ada dangling edge.
- Simpan riwayat perubahan.

Apabila anggota yang dihapus memiliki keturunan, pengguna harus diberi informasi dan opsi untuk mempertahankan atau memperbaiki hubungan keluarga sebelum operasi diselesaikan.

### Data Integrity

Validasi hubungan keluarga agar tidak terjadi:

- Seseorang menjadi orang tua dirinya sendiri.
- Seseorang menjadi pasangan dirinya sendiri.
- Circular ancestry.
- Hubungan pasangan duplikat.
- Hubungan anak duplikat.
- Satu anak terhubung ke lebih dari satu parent family unit untuk ancestry yang sama.
- Anak terhubung dengan family unit yang salah.
- Penambahan anak pada family unit yang belum memiliki tepat dua anggota pasangan.
- Penambahan anak dari card suami dan istri membuat dua family unit berbeda untuk pasangan yang sama.
- Relasi yang menyebabkan struktur generasi tidak valid.
- Penghapusan yang merusak struktur database.

## 12. Canvas Interaction

Family tree harus menggunakan infinite canvas yang nyaman digunakan pada desktop, tablet, dan smartphone.

Sediakan fitur:

- Drag to pan.
- Scroll to zoom.
- Pinch to zoom.
- Zoom in.
- Zoom out.
- Fit to view.
- Reset view.
- Fullscreen mode.
- Mini map.
- Search and focus.
- Auto layout.
- Collapse branch.
- Expand branch.
- Expand all.
- Collapse all.
- Focus family branch.

### Node Dragging

Bedakan antara menggeser canvas dan menggeser individual node.

Secara default, gunakan mode navigasi canvas agar pengguna tidak memindahkan card secara tidak sengaja.

Sediakan mode pengaturan layout jika pengguna ingin memindahkan node.

Ketika node dipindahkan:

- Konektor harus mengikuti secara real-time.
- Posisi junction harus diperbarui.
- Struktur hubungan tidak boleh berubah hanya karena posisi node berubah.
- Hierarki generasi harus tetap terjaga, misalnya dengan membatasi pergerakan node secara horizontal.
- Sediakan tombol Auto Layout untuk mengembalikan susunan otomatis.

Posisi manual sebaiknya bersifat lokal pada perangkat pengguna agar tidak mengganggu tampilan anggota keluarga lain.

## 13. Generation Navigation

Tambahkan generation indicator yang memudahkan pengguna mengetahui posisi setiap generasi.

Contoh:

- Generasi 1 â€” Leluhur
- Generasi 2
- Generasi 3
- Generasi 4
- Generasi 5
- Generasi 6 dan seterusnya.

Label generasi harus mengikuti posisi layout aktual.

Sediakan opsi untuk fokus pada generasi tertentu tanpa merusak hubungan keluarga.

Generasi harus dihitung berdasarkan struktur ancestry, bukan berdasarkan usia, tahun lahir, atau nilai yang dimasukkan secara sembarangan.

Pasangan mengikuti generasi family unit yang terkait.

Baseline generasi tidak mengubah ownership konektor. Anak tetap dirender dari junction parent family unit-nya sendiri walaupun ada family unit lain pada baseline yang sama. Jangan menghubungkan semua node dalam satu generasi dengan rail bersama.

## 14. Search & Navigation

Sediakan global search untuk mencari anggota keluarga berdasarkan:

- Nama lengkap.
- Nama panggilan.

Ketika hasil pencarian dipilih:

1. Buka cabang keluarga yang sedang collapsed jika diperlukan.
2. Pindahkan viewport menuju node yang dipilih.
3. Sesuaikan zoom.
4. Berikan highlight sementara.
5. Tampilkan detail anggota.

Gunakan animasi transisi yang halus.

Pencarian harus tetap nyaman digunakan pada family tree dengan ratusan hingga ribuan anggota.

## 15. Database Architecture

Gunakan Supabase PostgreSQL dengan relational database schema yang terstruktur.

Jangan menyimpan seluruh family tree sebagai satu JSON besar.

Gunakan tabel terpisah untuk individu, hubungan pasangan, family unit, dan hubungan anak.

### Table: persons

```text
id
full_name
nickname
gender
birth_date
birth_place
death_date
is_deceased
photo_path
domicile
occupation
biography
created_at
updated_at
```

### Table: family_units

```text
id
relationship_type
marriage_date
relationship_status
created_at
updated_at
```

### Table: family_unit_members

```text
id
family_unit_id
person_id
member_role
created_at
```

Tabel ini menyimpan anggota pasangan atau orang tua dalam satu family unit.

### Table: family_children

```text
id
family_unit_id
child_id
relationship_type
birth_order
created_at
updated_at
```

### Table: tree_settings

```text
id
family_name
root_family_unit_id
description
created_at
updated_at
```

### Table: activity_logs

```text
id
actor_id
action_type
entity_type
entity_id
previous_data
new_data
created_at
```

Tambahkan tabel lain jika memang diperlukan.

Implementasikan:

- UUID primary keys.
- Foreign keys.
- Unique constraints.
- Database indexes.
- Updated-at triggers.
- Transactional relationship mutations.
- Permanent delete dengan cleanup relasi dalam transaction.
- Row Level Security.
- Recursive ancestry validation.
- Database functions atau RPC untuk operasi relasi kompleks.

Gunakan database transaction untuk operasi yang mengubah beberapa tabel agar tidak terjadi data setengah tersimpan.

Generation level dihitung dari hubungan keluarga dan root family unit sebagai source of truth.

Jangan menggunakan field generation yang diisi secara manual sebagai sumber utama hierarki.

## 16. Supabase Integration

Integrasikan aplikasi dengan Supabase secara penuh.

Implementasikan:

- Database client.
- Browser client.
- Server client.
- Environment variable validation.
- CRUD anggota keluarga.
- CRUD hubungan keluarga.
- Supabase Storage.
- Supabase Realtime.
- Database migrations.
- Seed data.
- Error handling.
- Loading state.
- Optimistic updates dengan rollback.
- Data synchronization.

### Photo Upload

Pengguna dapat mengunggah foto dari perangkatnya.

Fitur:

- Image preview.
- Image crop.
- Image compression.
- Validasi tipe file.
- Validasi ukuran file.
- Upload progress.
- Replace photo.
- Remove photo.
- Default avatar.

Gunakan Supabase Storage bucket yang sesuai dengan kebijakan akses keluarga.

Jangan mengekspos Supabase service role key pada frontend.

## 17. Family Access & Security

Website ini bersifat personal dan nonkomersial.

Seluruh anggota keluarga yang memiliki akses harus dapat berkontribusi tanpa pembagian role yang rumit.

Gunakan sistem akses sederhana, misalnya shared family invitation atau passwordless authentication dengan Supabase Auth.

Ketentuan:

- Tidak ada approval manual untuk setiap perubahan.
- Tidak ada pembatasan hak edit berdasarkan posisi dalam keluarga.
- Semua anggota keluarga yang memiliki akses dapat melakukan CRUD.
- Pengunjung internet yang tidak memiliki akses tidak dapat mengubah database.
- Informasi pribadi keluarga tidak boleh terbuka secara tidak sengaja.
- Gunakan RLS untuk melindungi data dan foto.
- Catat aktivitas perubahan berdasarkan identitas pengguna.
- Jangan menyimpan password dalam bentuk plaintext.
- Jangan menggunakan hardcoded authentication secrets.

Sediakan local demo mode agar aplikasi dapat diuji sebelum Supabase dikonfigurasi.

Demo mode harus diberi penanda yang jelas dan tidak boleh berpura-pura bahwa data lokal telah tersimpan ke Supabase.

## 18. Dummy Data â€” Five Generations

Buat dummy data lengkap sampai generasi kelima.

Ketentuan wajib:

- Generasi pertama terdiri dari satu pasangan utama.
- Pasangan generasi pertama memiliki tepat sembilan anak kandung.
- Kesembilan anak memiliki nama yang berbeda.
- Sertakan pasangan pada setiap anggota keturunan dewasa dalam data dummy.
- Generasi berikutnya memiliki jumlah anak yang bervariasi.
- Gunakan variasi jumlah anak antara satu hingga empat per family unit yang memiliki keturunan.
- Sertakan beberapa family unit yang belum memiliki anak.
- Generasi kelima dapat terdiri dari anak-anak dan anggota dewasa sesuai skenario dummy.
- Gunakan nama Indonesia bernuansa Jawa.
- Gunakan nama akhir `Prawirodiharjo` hanya pada pasangan generasi pertama.
- Person pada generasi kedua dan seterusnya, termasuk pasangan mereka, tidak boleh memiliki `Prawirodiharjo` sebagai nama akhir.
- Jangan mewariskan nama akhir generasi pertama secara otomatis kepada seluruh keturunan. Gunakan nama akhir atau pola penamaan Indonesia/Jawa yang bervariasi pada setiap cabang keluarga.
- Setiap `full_name` yang dihasilkan harus unik untuk seluruh dataset dummy, bukan hanya unik di dalam sibling group.
- Jika `nickname` diisi pada data dummy, setiap `nickname` juga harus unik setelah normalisasi dan tidak boleh dipakai sebagai suffix pembeda.
- Pemeriksaan keunikan harus case-insensitive dan menggunakan normalisasi whitespace serta Unicode agar variasi kapitalisasi atau aksen tidak dianggap sebagai nama berbeda.
- Jangan menyelesaikan benturan nama dengan menambahkan nomor atau suffix pembeda seperti `Nama 2`, `Nama-3`, `Nama (4)`, atau pola penomoran lain.
- Generator harus memilih kombinasi nama Indonesia/Jawa lain yang tetap natural ketika terjadi benturan. Jika seluruh name pool habis, proses seed harus gagal dengan pesan yang jelas dan tidak melakukan insert parsial.
- Gunakan tanggal lahir yang konsisten secara kronologis.
- Gunakan foto placeholder atau avatar lokal yang konsisten.
- Seluruh hubungan orang tua, pasangan, dan anak harus valid.

Targetkan sekitar 150â€“250 individual person nodes, termasuk pasangan, untuk menguji skalabilitas layout.

Jumlah tersebut dapat disesuaikan berdasarkan hasil seed generation.

Gunakan seeded random generator agar data dummy dapat dibuat ulang secara deterministik.

Sebelum insert, seed generator wajib memvalidasi bahwa jumlah `full_name` yang telah dinormalisasi sama dengan jumlah person yang akan dibuat dan aturan nama akhir per generasi terpenuhi. Validasi harus dijalankan sebelum transaction di-commit dan seed tidak boleh dianggap berhasil jika ditemukan nama duplikat atau nama akhir generasi yang salah.

Tandai seluruh data sebagai data simulasi. Jangan menganggap nama dan informasi dummy sebagai sejarah asli keluarga Prawirodiharjo.

Sediakan script:

```text
npm run seed
```

Sediakan mekanisme untuk menghapus atau mengganti data dummy tanpa menghapus data keluarga asli secara tidak sengaja.

## 19. Activity History

Tambahkan riwayat perubahan keluarga yang dapat diakses pengguna.

Contoh aktivitas:

- Anggota keluarga baru ditambahkan.
- Informasi anggota diperbarui.
- Foto profil diganti.
- Hubungan pasangan ditambahkan.
- Hubungan orang tua diperbaiki.
- Anggota keluarga dihapus secara permanen.

Tampilkan:

- Nama pengguna yang melakukan perubahan.
- Jenis perubahan.
- Waktu perubahan.
- Anggota yang terdampak.

## 20. Responsive Design

### Desktop

- Family tree menggunakan area canvas maksimal.
- Floating toolbar.
- Side panel detail anggota.
- Mini map.
- Search bar.
- Generation indicator.

### Tablet

- Toolbar yang lebih ringkas.
- Collapsible detail panel.
- Touch gesture.
- Responsive navigation.

### Mobile

- Full-screen interactive canvas.
- Pinch to zoom.
- Drag to pan.
- Bottom sheet detail anggota.
- Compact floating toolbar.
- Search yang mudah diakses.
- Touch target yang nyaman.

Jangan memaksa seluruh family tree masuk ke dalam lebar layar smartphone.

Gunakan viewport navigation agar pengguna dapat menjelajahi cabang keluarga secara bebas.

## 21. Performance Optimization

Aplikasi harus mampu menangani family tree besar.

Target pengujian:

- 100 anggota.
- 250 anggota.
- 500 anggota.
- 1.000 anggota.

Implementasikan:

- Memoized custom nodes.
- Memoized custom edges.
- Efficient state selectors.
- Viewport-aware rendering jika diperlukan.
- Lazy loading foto.
- Image optimization.
- Database indexing.
- Batched state updates.
- Debounced search.
- Web Worker untuk layout calculation jika diperlukan.
- Layout recalculation hanya ketika struktur berubah.
- Collapse branch untuk mengurangi jumlah node aktif.

Jangan menghitung ulang seluruh layout setiap kali pengguna menggeser canvas, melakukan zoom, atau mengubah informasi yang tidak memengaruhi struktur keluarga.

## 22. Project Architecture

Gunakan struktur proyek yang modular, scalable, dan mudah dipelihara.

Contoh:

```text
trah-prawirodiharjo/
â”œâ”€â”€ app/
â”‚   â”œâ”€â”€ page.tsx
â”‚   â”œâ”€â”€ silsilah/
â”‚   â”œâ”€â”€ anggota/
â”‚   â”œâ”€â”€ tentang/
â”‚   â”œâ”€â”€ auth/
â”‚   â””â”€â”€ layout.tsx
â”œâ”€â”€ components/
â”‚   â”œâ”€â”€ ui/
â”‚   â”œâ”€â”€ layout/
â”‚   â”œâ”€â”€ family-tree/
â”‚   â”‚   â”œâ”€â”€ nodes/
â”‚   â”‚   â”œâ”€â”€ edges/
â”‚   â”‚   â”œâ”€â”€ canvas/
â”‚   â”‚   â”œâ”€â”€ toolbar/
â”‚   â”‚   â”œâ”€â”€ panels/
â”‚   â”‚   â””â”€â”€ dialogs/
â”‚   â”œâ”€â”€ members/
â”‚   â””â”€â”€ forms/
â”œâ”€â”€ features/
â”‚   â”œâ”€â”€ family-tree/
â”‚   â”œâ”€â”€ family-members/
â”‚   â”œâ”€â”€ relationships/
â”‚   â””â”€â”€ activity-history/
â”œâ”€â”€ lib/
â”‚   â”œâ”€â”€ supabase/
â”‚   â”œâ”€â”€ layout-engine/
â”‚   â”œâ”€â”€ graph/
â”‚   â”œâ”€â”€ validation/
â”‚   â””â”€â”€ utils/
â”œâ”€â”€ hooks/
â”œâ”€â”€ stores/
â”œâ”€â”€ types/
â”œâ”€â”€ supabase/
â”‚   â”œâ”€â”€ migrations/
â”‚   â””â”€â”€ seed.sql
â”œâ”€â”€ scripts/
â”œâ”€â”€ tests/
â”œâ”€â”€ public/
â”œâ”€â”€ .env.example
â”œâ”€â”€ package.json
â””â”€â”€ README.md
```

Struktur tersebut merupakan panduan awal. Sesuaikan jika terdapat pendekatan arsitektur yang lebih baik.

Pisahkan business logic, database access, graph transformation, layout calculation, dan presentation layer.

## 23. Testing Requirements

Jangan menganggap aplikasi selesai hanya karena halaman berhasil dirender.

Gunakan Vitest untuk unit dan integration testing serta Playwright untuk end-to-end testing jika memungkinkan.

Lakukan pengujian berikut:

### Family Structure Testing

- Generasi pertama memiliki satu pasangan.
- Generasi pertama memiliki tepat sembilan anak.
- Dummy data mencapai generasi kelima.
- Nama akhir `Prawirodiharjo` hanya digunakan oleh pasangan generasi pertama.
- Tidak ada person generasi kedua sampai kelima atau pasangan mereka yang memakai `Prawirodiharjo` sebagai nama akhir.
- Seluruh `full_name` pada dummy data unik setelah normalisasi case, whitespace, dan Unicode.
- Setiap `nickname` yang diisi pada dummy data juga unik setelah normalisasi.
- Tidak ada nama dummy yang memakai suffix penomoran untuk membedakan duplikasi.
- Setiap pasangan berada pada generasi yang sesuai.
- Setiap anak terhubung dengan orang tuanya yang benar.
- Setiap anak hanya memiliki satu parent family unit dan satu jalur parent-child menuju junction unit tersebut.
- Setiap family unit memiliki junction sendiri untuk setiap hubungan pasangan.
- Tidak terdapat circular ancestry.
- Tidak terdapat dangling edges.

### Layout Testing

- Node tidak saling bertumpuk.
- Pasangan berada berdampingan.
- Generasi sejajar.
- Cabang keluarga terpisah dengan baik.
- Layout dihitung dengan traversal rekursif dari root family unit sampai leaf.
- Rail setiap family unit hanya berada di antara anak-anak langsung unit tersebut.
- Junction berada di tengah pasangan dan memiliki satu garis turun ke rail unit yang sama.
- Tidak ada rail global yang melewati family unit atau subtree lain.
- Tidak ada anak yang menerima koneksi parent dari family unit lain.
- Konektor tidak menembus card.
- Penambahan anggota menghasilkan layout yang valid.
- Penghapusan anggota menghasilkan layout yang valid.
- Collapse dan expand tidak merusak struktur.

### Interaction Testing

- Pan.
- Zoom.
- Node dragging.
- Dynamic connectors.
- Search and focus.
- Fit view.
- Fullscreen.
- Mini map.
- Member detail.
- Add member.
- Edit member.
- Delete member.
- Delete member secara permanen dan memastikan card langsung hilang.
- Upload foto.

Pengujian aksi penambahan wajib mencakup:

- `Tambah Pasangan` tersedia dari card person mana pun.
- `Tambah Anak` tidak tersedia untuk person yang belum memiliki pasangan.
- Setelah dua person berpasangan, `Tambah Anak` tersedia dari card suami dan card istri.
- Anak baru selalu masuk ke family unit pasangan yang dipilih.
- Tidak tersedia aksi `Tambah Saudara` atau tombol tambah anggota global.

### Database Testing

- Data tersimpan setelah refresh.
- Hubungan keluarga tersimpan dengan benar.
- Penambahan anak dari kedua card pasangan tersimpan pada family unit yang sama.
- Penambahan anak tanpa pasangan ditolak pada UI dan database.
- Penghapusan permanen menghapus person dan membersihkan relasi tanpa dangling edge.
- Seed generator menolak dataset jika ada `full_name` duplikat setelah normalisasi.
- Seed generator menolak dataset jika nama akhir `Prawirodiharjo` muncul di luar pasangan generasi pertama.
- Realtime update bekerja pada dua sesi browser.
- RLS bekerja sesuai kebijakan.
- Pengguna tanpa akses tidak dapat memodifikasi data.
- Operasi gagal tidak menyebabkan data rusak.
- Concurrent updates ditangani dengan benar.

### Responsive Testing

Uji setidaknya pada ukuran:

- 1920 Ã— 1080.
- 1440 Ã— 900.
- 1280 Ã— 720.
- 768 Ã— 1024.
- 390 Ã— 844.

### Code Quality

Jalankan:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

Perbaiki seluruh error yang ditemukan sebelum menyatakan proyek selesai.

## 24. Development Workflow

Kerjakan secara bertahap tetapi lanjutkan sampai seluruh tahapan selesai.

### Phase 1 â€” Planning & Architecture

- Analisis kebutuhan.
- Tentukan database schema.
- Tentukan relationship model.
- Tentukan family tree layout algorithm.
- Tentukan design system.
- Inisialisasi proyek.

### Phase 2 â€” Database & Data Layer

- Buat Supabase migrations.
- Buat relational schema.
- Implementasikan RLS.
- Buat seed generator.
- Implementasikan CRUD.
- Implementasikan relationship validation.

### Phase 3 â€” Family Tree Engine

- Implementasikan graph transformation.
- Implementasikan family unit architecture.
- Implementasikan generation calculation.
- Implementasikan hierarchical layout.
- Implementasikan custom nodes.
- Implementasikan dynamic edges.
- Implementasikan viewport interaction.

Prioritaskan penyelesaian family tree engine sebelum memperbanyak halaman tambahan.

### Phase 4 â€” UI/UX Implementation

- Implementasikan design system.
- Buat halaman beranda.
- Buat halaman silsilah.
- Buat direktori keluarga.
- Buat halaman tentang.
- Buat detail drawer.
- Buat contextual action menu.
- Buat responsive navigation.

### Phase 5 â€” Collaborative Features

- Implementasikan add, edit, dan delete.
- Implementasikan relationship editing.
- Implementasikan photo upload.
- Implementasikan realtime synchronization.
- Implementasikan activity logs.
- Implementasikan permanent delete dan cleanup seluruh relasi yang terdampak.

### Phase 6 â€” Optimization & Quality Assurance

- Uji dummy data lima generasi.
- Uji layout kompleks.
- Uji performa.
- Uji responsive design.
- Perbaiki bug.
- Perbaiki visual inconsistencies.
- Jalankan lint, typecheck, test, dan production build.

### Phase 7 â€” Finalization

- Lengkapi README.
- Lengkapi environment configuration.
- Lengkapi database setup instructions.
- Dokumentasikan layout engine.
- Dokumentasikan cara mengganti dummy data.
- Dokumentasikan cara menjalankan aplikasi.
- Pastikan proyek siap untuk deployment Vercel pada tahap berikutnya.

Jangan berhenti setelah satu phase selesai. Lanjutkan secara mandiri ke phase berikutnya selama tidak ada blocker yang benar-benar membutuhkan informasi dari pengguna.

## 25. Final Deliverables

Hasil akhir wajib mencakup:

1. Source code Next.js lengkap.
2. Website dengan desain premium.
3. Interactive family tree yang berfungsi.
4. Dynamic hierarchical layout.
5. Dynamic relationship connectors.
6. Dummy data sampai lima generasi.
7. CRUD anggota keluarga.
8. CRUD hubungan keluarga.
9. Supabase database schema.
10. Supabase migration files.
11. Seed generator.
12. Supabase Storage integration.
13. Realtime synchronization.
14. Responsive desktop, tablet, dan mobile.
15. Authentication dan family access.
16. Activity history.
17. Permanent delete dengan cleanup relasi yang aman.
18. Automated tests.
19. `.env.example`.
20. README.md.
21. Production build yang berhasil jika lingkungan mendukung.

README harus mencakup cara menjalankan aplikasi dari awal:

```bash
npm install
npm run dev
```

Sertakan panduan konfigurasi Supabase, database migration, seed data, dan environment variables.

Apabila kredensial Supabase belum tersedia, selesaikan seluruh implementasi yang dapat dilakukan, sediakan demo mode, dan jelaskan langkah konfigurasi yang masih diperlukan.

Jangan mengklaim integrasi database telah berhasil diuji apabila kredensial atau database belum tersedia.

## 26. Non-Negotiable Requirements

- Jangan membuat sekadar landing page.
- Jangan membuat sekadar UI prototype.
- Jangan membuat family tree statis.
- Jangan hardcode posisi node.
- Jangan hardcode konektor.
- Jangan menghasilkan nama dummy duplikat atau membedakan duplikat dengan penomoran.
- Jangan memberi nama akhir `Prawirodiharjo` kepada seluruh keturunan. Nama akhir tersebut hanya untuk pasangan generasi pertama pada dummy data.
- Jangan membuat hubungan keluarga berdasarkan urutan array.
- Jangan menduplikasi anggota keluarga hanya untuk kebutuhan visualisasi.
- Jangan menggunakan dummy data sebagai satu-satunya sumber data aplikasi.
- Jangan membuat tombol yang tidak memiliki fungsi.
- Jangan menyediakan tombol tambah anggota global di luar contextual action menu pada card family tree.
- Jangan menyediakan aksi tambah saudara. Penambahan anggota hanya terdiri dari tambah pasangan dan tambah anak.
- Jangan menggunakan fake CRUD.
- Jangan membuat fitur yang terlihat selesai tetapi belum terhubung dengan database.
- Jangan meninggalkan TODO pada fitur utama.
- Jangan mengorbankan integritas hubungan keluarga demi kemudahan rendering.
- Jangan mengabaikan tampilan mobile.
- Jangan melakukan deployment Vercel pada tahap ini.

Prioritas tertinggi proyek ini adalah:

**Family tree yang akurat secara struktur, konektor yang benar-benar dinamis, layout hierarkis yang rapi, kolaborasi keluarga yang berfungsi, dan desain premium.**

## 27. Definition of Done

Proyek hanya dapat dianggap selesai apabila pengguna dapat membuka website, menjelajahi family tree lima generasi, memilih anggota keluarga, melihat detail, menambahkan pasangan dari card mana pun, menambahkan anak dari card suami atau istri setelah keduanya berpasangan, mengedit informasi, menghapus anggota secara permanen, serta melihat anggota yang dihapus langsung hilang dari struktur family tree.

Seluruh card dan konektor harus tetap sinkron ketika canvas digeser, diperbesar, diperkecil, atau ketika struktur keluarga berubah.

Pada mode Supabase, seluruh perubahan harus tersimpan secara permanen dan dapat dilihat oleh anggota keluarga lain yang memiliki akses.

Mulai kerjakan proyek Trah Prawirodiharjo sekarang. Lakukan implementasi langsung pada project workspace. Jangan hanya memberikan rekomendasi, tutorial, potongan kode, atau penjelasan konseptual.

Ambil keputusan teknis secara mandiri berdasarkan best practices. Dokumentasikan keputusan penting, keterbatasan, dan blocker yang ditemukan.

Kerjakan sampai seluruh fitur utama selesai dan aplikasi siap digunakan.

