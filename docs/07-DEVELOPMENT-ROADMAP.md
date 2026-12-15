# 07 — Development Roadmap

## 1. Jendela Waktu Proyek
Periode pelaksanaan proyek: **10–26 Desember 2026** (pembaruan status terakhir: **15 Desember 2026**). Seluruh pekerjaan dibagi ke dalam tujuh fase terukur dengan prioritas penyelesaian fitur inti (**P0**) dan fitur pembelajaran utama (**P1**).

## 2. Ringkasan Milestone & Status Aktual

| Periode | Fase / Milestone | Keluaran Utama | Status per 15 Des 2026 |
|---|---|---|---|
| 10–11 Des | **Fase 1 — Inisialisasi & Fondasi** | Repositori Vite + React + TypeScript + Three.js, struktur route, tata letak editorial | **Selesai** |
| 11–13 Des | **Fase 2 — Model 3D, Marker & Beranda** | Penyiapan model penampang 3D utama, kompilasi target `volcano.mind`, halaman `/`, awal registrasi aset | **Selesai** |
| 14 Des | **Fase 3 — Mesin Simulasi 7 Tahap & Shader** | State machine 7 tahap, custom GLSL shaders magma/subduksi/kaldera, sistem partikel & VFX erupsi pada `/ar` | **Selesai** |
| 15 Des | **Fase 4 — Audio, Eksplorasi 3D, Mitigasi & Konsolidasi** | Integrasi 7 audio `.mp3` Web Audio API, halaman `/explore` (6 hotspot & *floating callout*), halaman `/mitigation`, penghapusan `/simulation` lama, dokumentasi v2.0 | **Selesai** |
| 16–20 Des | **Fase 5 — Integrasi Akhir Kamera WebAR** | Penyambungan `VolcanoArScene.getSimulationRoot()` ke `anchor.group` MindAR, kalibrasi skala di atas kartu target, kartu info komponen AR | **Sedang Berjalan (Member A)** |
| 21–24 Des | **Fase 6 — Pengujian Smartphone HTTPS & QA** | Uji kamera belakang Android & iOS via HTTPS, validasi FPS & audio seluler, perbaikan temuan lapangan, deployment produksi | **Terjadwal** |
| 25–26 Des | **Fase 7 — Pelaporan & Demonstrasi Akhir** | Video demonstrasi akhir, URL/kode QR & kartu cetak 14 cm, rekap bukti pengujian perangkat fisik, laporan akademik | **Terjadwal** |

---

## 3. Rincian Pelaksanaan per Fase

### Fase 1 — Inisialisasi & Fondasi Aplikasi *(Selesai)*
- Menyiapkan proyek React 19, TypeScript, Vite, React Router, Three.js `0.160.0`, MindAR `1.2.5`, dan Vitest.
- Membangun kerangka navigasi responsif (`SiteLayout`), sistem token warna *dark mode* editorial, dan pembagian peran teknis tim.
- **Kriteria selesai:** Build produksi dan pemeriksaan tipe berjalan bersih tanpa galat.

### Fase 2 — Penyiapan Aset, Target Marker & Halaman Beranda *(Selesai)*
- Mengintegrasikan model penampang stratovolkano 3D utama (`public/assets/models/volcano-meshy-cutaway.glb`) dengan normalisasi sumbu Y-up dan skala dasar.
- Mendesain kartu target `volcano-target.svg` serta mengompilasi berkas pelacakan `volcano.mind` berikut pengujian unit dekoder target.
- Menyelesaikan halaman Beranda (`/`) lengkap dengan kanvas lanskap vulkanik geometris (`HeroVolcanoLandscapeCanvas`), pengantar naratif, dan navigasi `01–03`.
- **Kriteria selesai:** Beranda tampil responsif dan target `.mind` lulus uji kompatibilitas MindAR.

### Fase 3 — Mesin Simulasi Geologi 7 Tahap & Efek Prosedural *(Selesai)*
- Mengimplementasikan `GeologicalSimulationController` untuk 7 tahap berurutan dari kondisi dorman hingga erupsi puncak.
- Mengembangkan custom GLSL shaders (`onBeforeCompile`) untuk pendaran magma bertingkat, pergolakan konvektif `uChurn`, penampang X-Ray volume mantel & lempeng subduksi, serta deformasi runtuhan kaldera `uBlowout`.
- Membangun sistem VFX hemat memori: sulur suplai magma, kubah pendidihan lava, uap panas, turbulensi gas, gelombang seismik, ledakan awal, 36 pecahan batu, 24 bom vulkanik, aliran lava lereng progresif, dan *pyroclastic surge*.
- **Kriteria selesai:** Seluruh 7 tahap berjalan lancar pada mode Pratinjau Penampang 3D dan tervalidasi oleh pengujian unit Vitest.

### Fase 4 — Integrasi Audio, Eksplorasi Anatomi 3D, Mitigasi & Konsolidasi *(Selesai)*
- Mengakuisisi dan mendokumentasikan 7 berkas audio `.mp3` berlisensi bebas dari Wikimedia Commons serta membangun `VolcanoAudioManager` dengan *crossfade* 1 detik dan *unlock* peramban seluler.
- Menyelesaikan halaman Eksplorasi (`/explore`) dengan 6 *3D-to-2D projected hotspots*, *smooth camera focus*, *floating callout* putih bergaris penunjuk oranye, dan panel detail anatomi.
- Menyelesaikan halaman Mitigasi (`/mitigation`) dengan 4 tingkat status PVMBG, 3 fase keselamatan, 6 kartu deteksi dini tanda alam, 5 kartu bahaya vulkanik, dan tautan resmi MAGMA Indonesia & BNPB.
- Menghapus route `/simulation` 5 tahap lama dan model purwarupa lama, serta menyelaraskan seluruh dokumen di `docs/` dan `assets-documentation/`.
- **Kriteria selesai:** Keempat halaman aktif berfungsi utuh, seluruh tes otomatis lulus, dan dokumentasi versi 2.0 selaras dengan kode sumber.

### Fase 5 — Integrasi Akhir Kamera WebAR (`MindAR`) *(Sedang Berjalan)*
- Menyambungkan `VolcanoArScene.getSimulationRoot()` ke `anchor.group` pada `ArExperience.tsx` (dikerjakan oleh **Member A**).
- Mengkalibrasi posisi tumpuan, skala visual, dan rotasi model di atas kartu target fisik berukuran 14 cm.
- Menambahkan tampilan ringkas informasi komponen/tahap aktif pada layar kamera AR tanpa menghalangi objek gunung.
- **Kriteria selesai:** Model penampang dan animasi 7 tahap tertambat akurat mengikuti pergerakan kartu target pada kamera WebAR.

### Fase 6 — Pengujian Perangkat Fisik HTTPS, Optimasi & Deployment *(Terjadwal)*
- Menguji halaman `/ar` pada smartphone fisik (Android Chrome dan iOS Safari) melalui koneksi HTTPS (Cloudflare Quick Tunnel dan hosting statis produksi).
- Memvalidasi izin kamera belakang, pemulihan saat target keluar/masuk bidikan, kelancaran FPS pada Tahap 7, dan pemutaran audio *crossfade* di perangkat seluler.
- Mempublikasikan build final ke hosting HTTPS permanen beserta pembuatan kode QR akses cepat.
- **Kriteria selesai:** Seluruh skenario uji `T01`–`T15` pada [08-TESTING-AND-ACCEPTANCE.md](./08-TESTING-AND-ACCEPTANCE.md) berstatus lulus pada perangkat nyata.

### Fase 7 — Penyusunan Laporan Akhir & Video Demonstrasi *(Terjadwal)*
- Merekam video demonstrasi lengkap (eksplorasi anatomi 3D, simulasi 7 tahap dengan audio, pemindaian kartu target WebAR di smartphone nyata, dan halaman mitigasi).
- Menyusun laporan akhir akademik beserta lampiran tabel hasil pengujian dan bukti lisensi aset.
- **Kriteria selesai:** Paket pengumpulan akhir lengkap sesuai tenggat akademik 26 Desember 2026.

---

## 4. Matriks Prioritas Fitur
- **P0 (Wajib Lulus):** Halaman Beranda (`/`), pemuatan model penampang 3D utama, mesin simulasi geologi 7 tahap (visual shader/partikel + kontrol interaktif + audio) pada `/ar`, serta pelacakan kamera WebAR pada smartphone fisik.
- **P1 (Pendukung Utama — Selesai):** Halaman Eksplorasi Anatomi 3D (`/explore`) dengan 6 hotspot & *floating callout*, serta halaman Edukasi Mitigasi (`/mitigation`) berbasis rujukan PVMBG & BNPB.
- **Dikeluarkan dari Ruang Lingkup:** Halaman `/simulation` 5 tahap lama, checklist tas siaga, dan fitur kuis (`/quiz`).

## 5. Manajemen Risiko Teknis

| Risiko | Dampak | Strategi Mitigasi yang Diterapkan |
|---|---|---|
| Kamera WebAR diblokir pada jaringan HTTP lokal di ponsel | Tinggi | Menyediakan panduan pengujian Cloudflare HTTPS Quick Tunnel (`WEBAR-HTTPS-TESTING.md`) dan deployment hosting HTTPS |
| Audio tidak berbunyi pada Safari iOS akibat kebijakan autoplay | Sedang | Membuka kunci `AudioContext` melalui buffer hening tepat saat klik interaksi pertama pengguna di `VolcanoAudioManager.unlock()` |
| Penurunan FPS seluler saat puncak erupsi Tahap 7 | Tinggi | Menghindari *post-processing bloom*, membatasi `devicePixelRatio ≤ 1.75`, serta memakai `InstancedMesh` dan `BufferGeometry` pra-alokasi |
| Perbedaan skala objek antara Pratinjau 3D dan marker MindAR | Tinggi | Menyatukan objek dalam `getSimulationRoot()` dengan proyeksi ukuran partikel dan jangkauan `PointLight` yang *scale-invariant* |
| Target kartu sulit terlacak karena pantulan cahaya layar/kertas | Sedang | Mendesain `volcano-target.svg` berkontras tinggi dengan panduan cetak matte lebar 14 cm dan indikator status pencarian target |
