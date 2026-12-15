# 01 — Team Roles & Responsibilities

## 1. Struktur Kolaborasi Tim
Pengembangan **Volcano Explorer** dilaksanakan oleh tim beranggotakan dua orang dengan pemisahan tanggung jawab teknis yang terukur antara integrasi pelacakan kamera WebAR & pengujian perangkat fisik (**Member A**) dengan rekayasa antarmuka frontend, penyiapan model penampang 3D, mesin simulasi geologi 7 tahap, audio, dan dokumentasi (**Member B**). Penyusunan konsep ilmiah, integrasi akhir, serta pengujian penerimaan dilakukan secara kolaboratif.

## 2. Member A — Integrasi WebAR (MindAR) & Validasi Perangkat Fisik
**Tanggung Jawab Utama**
1. Menyambungkan grup induk simulasi 7 tahap (`VolcanoArScene.getSimulationRoot()`) ke dalam `anchor.group` MindAR pada mode **Kamera WebAR** di halaman `/ar`.
2. Mengkalibrasi skala, titik tumpu dasar, dan orientasi model penampang stratovolkano agar berdiri stabil serta proporsional tepat di atas bidang kartu target (`volcano.mind`).
3. Menambahkan kartu informasi komponen/tahap yang kontekstual dan ringkas pada tampilan kamera AR ketika target berhasil terdeteksi.
4. Memastikan panel kontrol simulasi (Mulai, Jeda, Lanjutkan, lompat Tahap 1–7, Ulangi, dan tombol audio) tetap ergonomis dan tidak menghalangi objek 3D pada layar ponsel.
5. Menjalankan pengujian kamera belakang, ketahanan pelacakan (*tracking stability*), perilaku pemulihan saat target hilang, dan pengukuran kelancaran *frame rate* pada smartphone fisik melalui koneksi HTTPS.
6. Mendokumentasikan bukti pengujian perangkat nyata (tangkapan layar, rekaman video, dan catatan perangkat/browser) ke dalam [08-TESTING-AND-ACCEPTANCE.md](./08-TESTING-AND-ACCEPTANCE.md) serta [10-DEVELOPMENT-LOG.md](./10-DEVELOPMENT-LOG.md).

**Keluaran (Deliverables)**
- Mode **Kamera WebAR (MindAR)** pada `/ar` terhubung penuh dengan grup simulasi 7 tahap dan kartu penjelasan kontekstual.
- Parameter transformasi (skala, rotasi, dan posisi kontak kartu) yang terkalibrasi untuk pemindaian dunia nyata.
- Laporan dan bukti pengujian kamera WebAR pada smartphone fisik melalui HTTPS.

## 3. Member B — Arsitektur Frontend, Model Penampang 3D, Simulasi & Dokumentasi
**Tanggung Jawab Utama**
1. Menyiapkan, memeriksa geometri, dan mengoptimalkan model penampang stratovolkano 3D utama (`public/assets/models/volcano-meshy-cutaway.glb`) beserta penyelarasan koordinat lokalnya.
2. Membangun fondasi aplikasi menggunakan React 19, TypeScript, Vite, dan React Router untuk empat halaman aktif (`/`, `/explore`, `/ar`, `/mitigation`) beserta tata letak responsif.
3. Mengembangkan halaman **Beranda (`/`)** dengan tata letak editorial, kanvas lanskap vulkanik geometris (`HeroVolcanoLandscapeCanvas`), pengantar naratif, dan kredit sumber resmi.
4. Mengembangkan halaman **Eksplorasi Anatomi 3D (`/explore`)** yang memuat 6 titik interaksi (*3D-to-2D projected hotspots*), pergerakan fokus kamera halus (*smooth focus*), panel detail anatomi, dan kartu dialog putih melayang (*floating callout*) bergaris penunjuk oranye.
5. Mengembangkan mesin **Simulasi Geologi 7 Tahap** pada `/ar`, meliputi *state machine* tahapan, custom GLSL shaders (auto-masking magma bertingkat, *magma churning*, X-Ray subduksi & mantel, *crater blowout*), sistem partikel/instanced VFX erupsi, serta `VolcanoAudioManager` berbasis Web Audio API untuk 7 efek suara `.mp3`.
6. Mengembangkan halaman **Edukasi Mitigasi (`/mitigation`)** yang mencakup selector 4 tingkat status gunung api PVMBG, tab 3 fase keselamatan, 6 kartu deteksi dini tanda alam, dan 5 kartu jenis bahaya vulkanik.
7. Menyediakan metode antarmuka `VolcanoArScene.getSimulationRoot()` beserta kerangka siklus hidup MindAR di `ArExperience.tsx`, menyusun dokumentasi arsitektur di `docs/`, serta melengkapi registrasi aset dan lisensi di `assets-documentation/`.

**Keluaran (Deliverables)**
- Aplikasi web produksi dengan empat halaman aktif (`/`, `/explore`, `/ar`, `/mitigation`) dan suite pengujian otomatis Vitest yang lulus.
- Mesin simulasi 7 tahap (visual 3D + shader + VFX + audio `.mp3`) yang telah selesai dan teruji pada mode Pratinjau Penampang 3D.
- Antarmuka `VolcanoArScene.getSimulationRoot()` siap pakai untuk penambatan ke `anchor.group` MindAR.
- Dokumentasi rekayasa (`docs/`) dan inventaris lisensi aset (`assets-documentation/`) yang mutakhir.

## 4. Tanggung Jawab Bersama
- Menyelaraskan akurasi istilah vulkanologi antara halaman eksplorasi, tahapan simulasi 7 tahap, dan materi mitigasi PVMBG/BNPB.
- Menguji perpindahan antar-mode (**Kamera WebAR** ↔ **Pratinjau Penampang 3D**) agar tidak terjadi kebocoran konteks WebGL, kamera tertinggal aktif, atau duplikasi pemutaran audio.
- Menyiapkan publikasi aplikasi pada hosting HTTPS, pembuatan kode QR akses kartu target, perekaman video demonstrasi akhir, serta penyusunan laporan akademik.

## 5. Kontrak Integrasi Teknis (`VolcanoArScene` ↔ `MindAR`)
Untuk menjaga pemisahan kerja yang bersih pada `src/features/ar/volcanoArScene.ts` dan `src/features/ar/ArExperience.tsx`:
- **Pengambilan Grup Simulasi:** Panggil `arScene.getSimulationRoot()` yang mengembalikan objek `THREE.Group` induk (`root`) berisi model penampang stratovolkano 3D, penampang X-Ray zona subduksi/mantel, pencahayaan lokal, shader magma, dan seluruh sistem partikel erupsi dalam satu kerangka koordinat ternormalisasi.
- **Titik Penyambungan AR:** Lampirkan grup dari `getSimulationRoot()` ke `anchor.group` pada lokasi penanda `// TODO (Integrasi AR)` di `ArExperience.tsx`, dan pindahkan kembali grup tersebut ke `previewScene` ketika pengguna beralih ke tab **Pratinjau Penampang 3D (Non-AR)**.
- **Sinkronisasi State & Audio:** Pembaruan animasi cukup memanggil `arScene.update(delta)` di dalam `renderer.setAnimationLoop(...)`; state tahapan (`GeologicalStageId`) dan pemutaran suara (`VolcanoAudioManager`) otomatis tetap sinkron dengan tombol kontrol UI yang sudah tersedia.

## 6. Protokol Koordinasi Tim
- Setiap perubahan pada berkas bersama (`src/features/ar/ArExperience.tsx` dan `src/features/ar/volcanoArScene.ts`) wajib melalui pemeriksaan `npm run typecheck`, `npm test`, dan `npm run build` sebelum digabungkan.
- Setiap keputusan teknis baru atau hasil uji perangkat fisik dicatat secara kronologis pada [10-DEVELOPMENT-LOG.md](./10-DEVELOPMENT-LOG.md).
