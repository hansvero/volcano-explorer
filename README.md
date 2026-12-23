# Volcano Explorer
**Media Pembelajaran Vulkanologi Interaktif Berbasis 3D dan Web Augmented Reality**

Volcano Explorer merupakan media pembelajaran berbasis web yang dikembangkan untuk membantu pengguna memahami anatomi gunung berapi, proses geologi pembentuk aktivitas vulkanik, serta prinsip dasar mitigasi bencana gunung api melalui pengalaman belajar yang visual dan interaktif.

Proyek ini mengintegrasikan visualisasi penampang gunung berapi tiga dimensi, simulasi proses geologi dalam tujuh tahapan, narasi audio, efek suara, dan teknologi Web Augmented Reality (WebAR). Melalui pendekatan tersebut, pengguna dapat mengeksplorasi struktur internal gunung berapi sekaligus mengamati bagaimana proses vulkanologi berlangsung dari kondisi awal hingga erupsi.

## Tentang Proyek
Fenomena vulkanologi melibatkan berbagai proses geologi yang berlangsung di bawah permukaan bumi dan tidak dapat diamati secara langsung dalam kehidupan sehari-hari. Proses seperti pembentukan magma, pergerakan magma melalui kerak bumi, akumulasi magma, eksolusi gas, hingga erupsi memerlukan pemahaman mengenai hubungan antara struktur geologi dan dinamika aktivitas vulkanik.

Volcano Explorer dikembangkan untuk menyajikan materi tersebut melalui media pembelajaran digital yang menggabungkan penjelasan ilmiah dengan representasi visual tiga dimensi.

Pengguna tidak hanya membaca materi, tetapi juga dapat berinteraksi dengan bagian-bagian anatomi gunung berapi, mengikuti simulasi perubahan kondisi geologi, dan menampilkan model pembelajaran dalam lingkungan nyata melalui kamera smartphone.

## Tujuan Pengembangan
Volcano Explorer memiliki beberapa tujuan utama:

- Memperkenalkan struktur anatomi gunung berapi beserta fungsi setiap bagiannya.
- Membantu pengguna memahami rangkaian proses geologi yang berkaitan dengan aktivitas vulkanik.
- Menyajikan materi vulkanologi melalui simulasi visual tiga dimensi yang interaktif.
- Memanfaatkan teknologi WebAR sebagai alternatif penyajian objek pembelajaran dalam lingkungan nyata.
- Meningkatkan pemahaman dasar mengenai aktivitas vulkanik dan mitigasi bencana gunung api.

## Fitur Utama

### 1. Eksplorasi Anatomi Gunung Berapi
Menyediakan visualisasi penampang tiga dimensi stratovolkano yang memungkinkan pengguna mengenali struktur internal gunung berapi.

Terdapat enam bagian utama yang dapat dieksplorasi:

- Kawah.
- Pipa kepundan.
- Retakan samping.
- Lapisan stratovolkano.
- Dapur magma.
- Zona subduksi dan mantel.

Setiap bagian dilengkapi titik interaksi dan penjelasan mengenai karakteristik, fungsi, serta keterkaitannya dengan sistem vulkanik.

### 2. Simulasi Proses Geologi Tujuh Tahap
Menyajikan simulasi interaktif mengenai rangkaian proses geologi yang berkaitan dengan aktivitas gunung berapi.

| Tahap | Proses Geologi |
|---|---|
| 1 | Kondisi Awal Gunung Berapi |
| 2 | Proses Pembentukan Magma |
| 3 | Pergerakan Magma Menuju Kerak Bumi |
| 4 | Akumulasi Magma di Dapur Magma |
| 5 | Peningkatan Tekanan dan Eksolusi Gas |
| 6 | Aktivitas Vulkanik Menjelang Erupsi |
| 7 | Erupsi Gunung Berapi |

Setiap tahapan divisualisasikan melalui animasi tiga dimensi dan perubahan kondisi objek sesuai proses yang sedang berlangsung.

Simulasi juga dilengkapi dengan:

- Narasi audio yang menjelaskan setiap tahapan.
- Efek suara yang disesuaikan dengan kejadian dalam simulasi.
- Pergerakan kamera sinematik pada mode pratinjau 3D.
- Kontrol mulai, jeda, lanjutkan, dan reset simulasi.

### 3. Web Augmented Reality (WebAR)
Menghadirkan pengalaman pembelajaran berbasis augmented reality melalui kamera smartphone.

Dengan memindai marker yang telah disediakan, pengguna dapat menampilkan model gunung berapi tiga dimensi dalam lingkungan nyata. Mode WebAR juga mendukung simulasi geologi tujuh tahap yang dilengkapi narasi dan efek suara sesuai dengan kejadian visual. Audio mulai diputar setelah pengguna menekan **Mulai Simulasi**; pemindaian marker saja tidak memulai audio.

Pengalaman ini dijalankan melalui browser yang mendukung WebAR tanpa memerlukan instalasi aplikasi augmented reality terpisah.

### 4. Edukasi Mitigasi Bencana Vulkanik
Menyediakan materi edukasi mengenai aktivitas dan potensi bahaya gunung berapi sebagai pengenalan terhadap kesiapsiagaan bencana.

Materi mencakup:

- Empat tingkat status aktivitas gunung api.
- Tiga fase keselamatan.
- Tanda-tanda awal aktivitas vulkanik.
- Jenis bahaya yang berkaitan dengan erupsi.
- Referensi informasi kebencanaan dari PVMBG dan BNPB.

Informasi disajikan sebagai materi edukasi dan bukan pengganti arahan resmi dari otoritas kebencanaan.

## Struktur Halaman Aplikasi
Volcano Explorer memiliki empat halaman utama:

| Route | Halaman | Deskripsi |
|---|---|---|
| `/` | Beranda | Pengenalan proyek dan navigasi fitur pembelajaran. |
| `/explore` | Eksplorasi Anatomi | Eksplorasi penampang gunung berapi dalam visualisasi 3D. |
| `/ar` | Simulasi 3D dan WebAR | Simulasi geologi tujuh tahap melalui mode Non-AR dan kamera WebAR. |
| `/mitigation` | Mitigasi | Edukasi aktivitas, tanda bahaya, dan mitigasi bencana vulkanik. |

## Teknologi yang Digunakan
Proyek ini dikembangkan menggunakan teknologi web modern dengan dukungan visualisasi tiga dimensi, augmented reality, dan pengelolaan audio.

| Teknologi | Peran |
|---|---|
| React 19 | Pengembangan antarmuka pengguna. |
| TypeScript | Pengembangan aplikasi dengan sistem tipe statis. |
| Vite | Development server dan proses build. |
| Three.js | Visualisasi dan interaksi objek tiga dimensi. |
| MindAR | Pelacakan marker untuk pengalaman WebAR. |
| Web Audio API | Pengelolaan narasi dan efek suara. |
| GLSL Shaders | Penerapan efek visual pada objek 3D. |
| Vitest | Pengujian otomatis aplikasi. |

## Menjalankan Proyek

### Persyaratan
Pastikan Node.js dan npm telah terpasang pada komputer.

### Instalasi
Clone repository dan masuk ke direktori proyek:

```bash
git clone https://github.com/hansvero/volcano-explorer.git
cd volcano-explorer
```

Instal seluruh dependensi:

```bash
npm install
```

Jalankan development server:

```bash
npm run dev
```

### Pemeriksaan dan Build
Jalankan pemeriksaan tipe TypeScript:

```bash
npm run typecheck
```

Jalankan pengujian otomatis:

```bash
npm test
```

Buat build produksi:

```bash
npm run build
```

Untuk menjalankan hasil build secara lokal:

```bash
npm run preview
```

## Dokumentasi Proyek
Dokumentasi pengembangan dan informasi teknis tersedia dalam direktori [`docs/`](./docs/).

Dokumen utama:

- [Project Overview](./docs/00-PROJECT-OVERVIEW.md) — gambaran umum, tujuan, dan ruang lingkup proyek.
- [Team Roles](./docs/01-TEAM-ROLES.md) — pembagian tanggung jawab pengembangan.
- [Technical Architecture](./docs/03-TECHNICAL-ARCHITECTURE.md) — arsitektur dan teknologi aplikasi.
- [Storyboard and Simulation](./docs/06-STORYBOARD-AND-SIMULATION.md) — rancangan simulasi geologi tujuh tahap.
- [Testing and Acceptance](./docs/08-TESTING-AND-ACCEPTANCE.md) — skenario dan kriteria pengujian.
- [Development Standards](./docs/09-DEVELOPMENT-STANDARDS.md) — standar pengembangan aplikasi.
- [Asset Documentation](./assets-documentation/README.md) — dokumentasi aset dan sumber penggunaannya.

## Pengembangan
Volcano Explorer dikembangkan sebagai proyek media pembelajaran yang mengintegrasikan teknologi web dengan visualisasi geologi untuk mendukung penyampaian materi vulkanologi secara interaktif.

Pengembangannya berfokus pada penyajian informasi yang mudah dipahami, visualisasi yang informatif, serta pengalaman belajar yang dapat diakses melalui perangkat desktop maupun smartphone yang kompatibel.

---

**Volcano Explorer — Exploring Volcanoes Through Interactive 3D and Augmented Reality.**
