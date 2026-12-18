# 10 — Development Log & Architecture Decision Record

## 1. Tujuan Dokumen
Dokumen ini mencatat riwayat perkembangan implementasi secara kronologis (`10–15 Desember 2026`) serta rekam keputusan arsitektur utama (*Architecture Decision Records* / ADR) pada proyek **Volcano Explorer** agar seluruh anggota tim memiliki rujukan teknis yang akurat dan selaras.

## 2. Ringkasan Status Produk Saat Ini (15 Desember 2026)
- **Versi Dokumentasi:** `2.0`
- **Halaman Aktif:** 4 route utama — Beranda (`/`), Eksplorasi Anatomi 3D (`/explore`), WebAR & Simulasi Geologi 7 Tahap (`/ar`), dan Edukasi Mitigasi (`/mitigation`).
- **Tumpukan Produksi:** React 19, TypeScript, Vite, React Router DOM, Three.js `0.160.0`, MindAR `1.2.5`, Web Audio API, dan Vitest.
- **Status Implementasi:** Seluruh halaman frontend, eksplorasi 6 titik anatomi + *floating callout*, mesin simulasi 7 tahap beserta custom GLSL shaders + VFX erupsi + 7 efek suara `.mp3`, serta materi mitigasi PVMBG/BNPB telah selesai dan lulus uji otomatis. Penyambungan akhir `VolcanoArScene.getSimulationRoot()` ke `anchor.group` MindAR dan pengujian kamera smartphone fisik melalui HTTPS sedang dilaksanakan pada Fase 5–6.

---

## 3. Riwayat Pengembangan Kronologis

### 2026-12-10 — Inisialisasi Fondasi Aplikasi & Tata Letak Navigasi
- **Cakupan:** Penyusunan fondasi proyek React + TypeScript + Vite beserta konfigurasi Three.js, React Router, token desain *dark mode* editorial (`global.css`), komponen kerangka global (`SiteLayout`), dan halaman Beranda responsif awal.
- **Berkas Utama:** `package.json`, `vite.config.ts`, `tsconfig*.json`, `src/App.tsx`, `src/components/layout/SiteLayout.tsx`, `src/pages/LandingPage.tsx`, `src/styles/global.css`.
- **Verifikasi:** `npm run typecheck` dan `npm run build` lulus tanpa galat; pemeriksaan tata letak responsif pada lebar layar `320 px` hingga `1280 px` bebas dari *horizontal overflow*.

### 2026-12-11 s/d 2026-12-13 — Kurasi Model Penampang 3D, Target Marker MindAR & Kanvas Hero
- **Cakupan:** Penyiapan model penampang stratovolkano 3D utama (`public/assets/models/volcano-meshy-cutaway.glb`), perancangan kartu target pelacakan kontras tinggi (`public/assets/markers/volcano-target.svg`), kompilasi target biner `public/assets/markers/volcano.mind`, pembuatan pengujian dekoder target (`target-compiler.test.ts`), pembaruan kanvas ilustrasi lanskap geometris pada hero beranda (`HeroVolcanoLandscapeCanvas.tsx`), serta uji konektivitas HTTPS menggunakan Cloudflare Quick Tunnel.
- **Berkas Utama:** `public/assets/models/volcano-meshy-cutaway.glb`, `public/assets/markers/volcano-target.svg`, `public/assets/markers/volcano.mind`, `src/features/ar/target-compiler.test.ts`, `src/pages/HeroVolcanoLandscapeCanvas.tsx`, `docs/WEBAR-HTTPS-TESTING.md`.
- **Verifikasi:** Pengujian kompilator/dekoder MindAR lulus di Vitest; seluruh aset statis merespons `HTTP 200` melalui jalur HTTPS Quick Tunnel.

### 2026-12-14 — Pengembangan Mesin Simulasi Geologi 7 Tahap & Kerangka WebAR
- **Cakupan:** Pembuatan `GeologicalSimulationController` untuk 7 tahap proses geologi (`NORMAL` hingga `ERUPSI`), normalisasi penempatan model penampang 3D di atas bidang kartu target, pembangunan `ArExperience.tsx` dengan pengalih mode **Kamera WebAR (MindAR)** dan **Pratinjau Penampang 3D (Non-AR)**, serta penyediaan kontrol pemutaran lengkap (Mulai, Jeda, Lanjutkan, lompat tahap 1–7, Ulangi, dan pengatur skala durasi).
- **Berkas Utama:** `src/features/ar/geologicalSimulation.ts`, `src/features/ar/volcanoArScene.ts`, `src/features/ar/ArExperience.tsx`, `src/features/ar/ArExperience.css`, `src/features/ar/volcanoArScene.test.ts`.
- **Verifikasi:** Pemeriksaan TypeScript, suite unit test *state machine* 7 tahap, dan build produksi lulus.

### 2026-12-15 (Sesi 1) — Overhaul Custom GLSL Shaders, Hologram X-Ray Subduksi & VFX Erupsi Puncak
- **Cakupan:**
  1. Mengganti geometri primitif bertumpuk dengan injeksi shader GLSL (`onBeforeCompile` pada `volcanoShaders.ts`) untuk auto-masking pendaran magma bertingkat berdasarkan ketinggian lokal (`uMagmaLevel`, `uHeat`, `uTime`), pergolakan urat magma konvektif FBM (`uChurn`), serta deformasi runtuhan puncak kawah menjadi kaldera (`uBlowout`) pada Tahap 7.
  2. Memperjelas visualisasi bawah alas gunung dengan penampang X-Ray volume mantel bergradasi vertikal, lempeng subduksi 3D melengkung bertepi menyala dan berpanah aliran *UV scrolling*, zona pelelehan terfokus, serta 3 sulur `TubeGeometry` suplai magma bergelombang dan partikel bara naik.
  3. Menambahkan 10 kubah lava mendidih (*boiling domes*) beserta percikan bara di permukaan dapur magma, uap panas berlapis sepanjang pipa kepundan, kilatan ledakan awal Tahap 7 (`1,8` detik), 36 pecahan batu kaldera (*Dodecahedron InstancedMesh*), 24 bom vulkanik pijar, aliran lava lereng progresif yang mengikuti kontur geometri gunung, serta 72 partikel *pyroclastic surge*.
- **Berkas Utama:** `src/features/ar/volcanoShaders.ts`, `src/features/ar/proceduralTextures.ts`, `src/features/ar/volcanoArScene.ts`, `src/features/ar/geologicalSimulation.ts`, `src/features/ar/volcanoArScene.test.ts`.
- **Verifikasi:** `npm run typecheck`, `npm test`, dan `npm run build` lulus penuh tanpa alokasi node scene baru per *frame*.

### 2026-12-15 (Sesi 2) — Integrasi 7 Efek Suara Web Audio API (`VolcanoAudioManager`)
- **Cakupan:** Pengadaan dan konversi 7 berkas audio `.mp3` berlisensi bebas (Public Domain & CC BY-SA 4.0) dari Wikimedia Commons ke `public/audio/` beserta arsip dan pencatatan lisensi di `assets-documentation/`. Mengimplementasikan `VolcanoAudioManager.ts` dengan *crossfade* `1,0` detik antar-tahap, *unlock* `AudioContext` pada klik pertama untuk kompatibilitas peramban seluler, penanganan gagal muat non-fatal, dan tombol bisu/suara (`🔊 / 🔇`) di sudut kanan atas viewport `/ar`.
- **Berkas Utama:** `src/features/ar/VolcanoAudioManager.ts`, `src/features/ar/ArExperience.tsx`, `public/audio/01_normal_wind.mp3` s/d `07_eruption_boom.mp3`, `assets-documentation/audio/README.md`, `assets-documentation/ASSET-REGISTER.md`, `assets-documentation/LICENSE-SUMMARY.md`, `assets-documentation/references/source-links.md`.
- **Verifikasi:** Pemeriksaan TypeScript dan pembundelan produksi lulus; atribusi kreator audio ditambahkan pada footer `SiteLayout.tsx`.

### 2026-12-15 (Sesi 3) — Halaman Eksplorasi Anatomi 3D (`/explore`) & Floating Callout
- **Cakupan:** Mengimplementasikan halaman `/explore` menggunakan penampang stratovolkano 3D dalam mode tenang (`setExplorationMode(true)`), enam titik interaksi *3D-to-2D projected hotspots* (Kawah, Pipa Kepundan, Retakan Samping, Lapisan Stratovolkano, Dapur Magma, serta Zona Subduksi & Mantel), pergerakan fokus kamera halus, panel detail komponen, serta kartu dialog putih melayang (*floating callout*) dengan garis penunjuk SVG oranye dan *auto-clamping* tepi layar `16 px`.
- **Berkas Utama:** `src/data/exploreComponents.ts`, `src/features/explore/ExploreExperience.tsx`, `src/features/explore/ExploreExperience.css`, `src/features/explore/exploreFocus.ts`, `src/features/explore/exploreData.test.ts`.
- **Verifikasi:** `npm run typecheck`, `npm test` (termasuk pengujian proyeksi koordinat & *clamping*), dan `npm run build` lulus.

### 2026-12-15 (Sesi 4) — Halaman Edukasi Mitigasi (`/mitigation`), Konsolidasi Route & Dokumentasi v2.0
- **Cakupan:**
  1. Menyelesaikan halaman `/mitigation` yang memuat selector interaktif 4 tingkat status gunung api PVMBG (Normal, Waspada, Siaga, Awas), tab 3 fase keselamatan (Pra-Erupsi, Saat Erupsi, Pasca-Erupsi), 6 kartu deteksi dini tanda alam menjelang erupsi yang terhubung ke tahap simulasi, 5 kartu jenis bahaya vulkanik berikon SVG, serta rujukan resmi MAGMA Indonesia (PVMBG) dan BNPB.
  2. Menghapus halaman `/simulation` 5 tahap lama beserta model purwarupa lama yang tidak lagi digunakan, menyediakan kontrak `VolcanoArScene.getSimulationRoot()` untuk penambatan akhir ke `anchor.group` MindAR oleh Member A, serta menyelaraskan seluruh dokumen di `docs/` ke versi `2.0`.
- **Berkas Utama:** `src/data/mitigationContent.ts`, `src/data/mitigationContent.test.ts`, `src/features/mitigation/MitigationExperience.tsx`, `src/features/mitigation/MitigationExperience.css`, `src/App.tsx`, `src/data/navigation.ts`, serta seluruh berkas pada folder `docs/`.
- **Verifikasi:** `npm run typecheck`, `npm test`, dan `npm run build` lulus bersih.

---

## 4. Architecture Decision Records (ADR)

### ADR-001 — Pemilihan Stack Frontend, Three.js `0.160.0` & MindAR `1.2.5`
- **Tanggal:** 2026-12-10 (Diperbarui 2026-12-14)
- **Status:** Accepted
- **Konteks:** Aplikasi membutuhkan antarmuka web edukatif multi-halaman yang ringan, mampu merender model penampang `.glb` dengan custom GLSL shaders, serta menjalankan pelacakan gambar (*image tracking*) kamera WebAR langsung di peramban smartphone tanpa aplikasi natif.
- **Opsi yang Dipertimbangkan:**
  1. React + TypeScript + Vite dengan Three.js murni (`0.160.0`) dan `MindARThree` (`1.2.5`).
  2. Pembungkus deklaratif berbasis A-Frame atau pustaka komponen 3D tingkat tinggi tambahan.
- **Keputusan:** Menggunakan **React 19 + TypeScript + Vite** yang dipadukan langsung dengan **Three.js `0.160.0`** dan **MindAR `1.2.5`**.
- **Alasan Teknis:** MindAR `1.2.5` terintegrasi langsung dengan API scene, kamera, dan `WebGLRenderer` Three.js `0.160.0`. Pemakaian Three.js secara langsung memberi kendali penuh atas injeksi `onBeforeCompile` shader GLSL, pembaruan buffer partikel bebas alokasi memori per *frame*, dan pelepasan sumber daya GPU saat berpindah halaman.
- **Konsekuensi:** Siklus hidup kanvas WebGL dan pembersihan kamera/memori dikelola secara eksplisit melalui `useEffect` pada `ExploreExperience.tsx` serta `ArExperience.tsx`.
- **Validasi:** Pemeriksaan tipe statis, suite pengujian Vitest, dan bundel produksi Vite berjalan stabil.

### ADR-002 — Konsolidasi Simulasi Geologi 7 Tahap, Model Tunggal & Web Audio API pada `/ar`
- **Tanggal:** 2026-12-15
- **Status:** Accepted (Menggantikan rancangan awal `/simulation` 5 tahap terpisah)
- **Konteks:** Memisahkan halaman simulasi 5 tahap dengan model berbeda dari halaman WebAR 7 tahap menimbulkan duplikasi logika animasi, perbedaan gaya visual antar-model, dan beban aset ganda pada jaringan seluler.
- **Opsi yang Dipertimbangkan:**
  1. Mempertahankan dua halaman simulasi terpisah (`/simulation` 5 tahap dan `/ar` 7 tahap) dengan tiga berkas `.glb` berbeda.
  2. Mengonsolidasikan seluruh simulasi proses geologi menjadi **7 tahap terpadu** pada halaman `/ar` (mendukung mode Kamera WebAR dan mode Pratinjau Penampang 3D) serta memakai satu model penampang stratovolkano tunggal (`volcano-meshy-cutaway.glb`) bersama halaman `/explore`.
- **Keputusan:** Memilih **Opsi 2** — menyatukan pengalaman simulasi 7 tahap beserta `VolcanoAudioManager` (Web Audio API) di `/ar`, mengekspos grup 3D terpadu melalui `VolcanoArScene.getSimulationRoot()`, menggunakan model penampang yang sama untuk `/explore`, serta menghapus route `/simulation` lama.
- **Alasan Teknis:** Satu model `.glb` tunggal menghemat ukuran unduhan pengguna, menjaga kesinambungan visual anatomi dari `/explore` ke `/ar`, dan memastikan objek serta efek shader/partikel yang telah teruji pada Pratinjau 3D dapat langsung dipasang ke `anchor.group` MindAR tanpa menulis ulang kode animasi.
- **Konsekuensi:** Navigasi utama menjadi lebih fokus dengan 4 halaman (`/`, `/explore`, `/ar`, `/mitigation`), dan integrasi akhir WebAR oleh Member A cukup menambatkan grup dari `getSimulationRoot()` ke `anchor.group`.
- **Validasi:** Seluruh pengujian unit (`volcanoArScene.test.ts`, `target-compiler.test.ts`, `exploreData.test.ts`, `mitigationContent.test.ts`) dan build produksi lulus tanpa regresi.

---

### 2026-12-17 — Integrasi Simulasi 7 Tahap ke Kamera WebAR (Member A)
- **Cakupan:** Memuat model saat kamera dimulai dan menambatkan `getSimulationRoot()` ke `anchor.group` (skala `1.1`, tegak lurus kartu); kartu informasi ringkas dengan tombol Mulai/Jeda/Lanjutkan; audio ikut terjeda saat target hilang; stepper dua baris di ponsel.
- **Berkas:** `ArExperience.tsx`, `ArExperience.css`, `arPlacement.ts`, `arPlacement.test.ts`.
- **Verifikasi:** `typecheck`, `test`, `build` lulus; deteksi dengan kamera tiruan di Chromium. Uji ponsel fisik belum dilakukan.
