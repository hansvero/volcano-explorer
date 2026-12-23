# 08 — Testing & Acceptance Criteria

## 1. Prinsip Pengujian
- Setiap fitur diuji berdasarkan perilaku fungsional aktual dan bukan sekadar kemunculan antarmuka statis.
- Pemeriksaan tipe statis (`npm run typecheck`), pengujian unit otomatis (`npm test`), dan pembundelan produksi (`npm run build`) wajib lulus sebelum pengujian manual dinyatakan valid.
- Pengalaman kamera **WebAR** hanya boleh dinyatakan **LULUS PENUH** apabila telah diuji langsung menggunakan kamera belakang pada smartphone fisik melalui koneksi HTTPS dengan kartu target `volcano-target.svg`.
- Setiap keterbatasan atau skenario yang masih menunggu perangkat fisik dicatat secara transparan tanpa klaim sepihak.

## 2. Verifikasi Otomatis Terpasang
Perintah pengujian standar proyek pada lingkungan pengembangan (status tercatat **23 Desember 2026**):

Seluruh test berada di `src/tests/`, dikelompokkan berdasarkan domain dan
fitur. Vitest menemukan pola `*.test.ts` secara default; tidak diperlukan
konfigurasi pengujian khusus.

| Perintah | Cakupan Pemeriksaan | Status Aktual |
|---|---|---|
| `npm run typecheck` | Pemeriksaan tipe TypeScript (`tsc -b`) pada seluruh komponen React, modul Three.js, MindAR, dan Web Audio API | **LULUS** (`0` error) |
| `npm test` | Suite Vitest untuk *state machine* 7 tahap, struktur scene 3D & custom shader, kompilasi/dekode target `volcano.mind`, proyeksi & *clamping* hotspot `/explore`, serta validasi data `/mitigation` | **LULUS** (39/39 tes) |
| `npm run build` | Pembundelan aset produksi klien oleh Vite ke direktori `dist/` | **LULUS** |
| `git diff --check` | Memeriksa whitespace dan penanda konflik pada perubahan | **LULUS** |

Validasi runtime standalone menjalankan 7 pemeriksaan: typecheck, build,
test, respons route `/ar`, target `volcano.mind`, model GLB, dan `git diff
--check`. Semua lulus. Pemeriksaan HTTP aset bukan pengganti uji kamera
smartphone fisik; T12–T13 masih menunggu.

---

## 3. Skenario Pengujian Fungsional (`T01`–`T16`)

| ID | Halaman | Skenario Pengujian | Hasil yang Diharapkan | Prioritas | Status Saat Ini |
|---|---|---|---|---|---|
| `T01` | `/` | Membuka halaman Beranda dan memeriksa kanvas hero serta footer | Tajuk utama, kanvas lanskap vulkanik geometris, pengantar naratif, 3 kartu ruang belajar (`01–03`), serta footer kredit audio & rujukan PVMBG/BNPB tampil utuh | P0 | **LULUS** (Desktop & Viewport Mobile) |
| `T02` | Global | Menguji seluruh tautan navigasi utama (`Beranda`, `Eksplorasi`, `WebAR`, `Mitigasi`) dan route tak dikenal | Keempat halaman aktif terbuka tanpa *reload* penuh; menu lipat seluler berfungsi; path tak dikenal menampilkan halaman `404` dengan tombol kembali | P0 | **LULUS** (Desktop & Viewport Mobile) |
| `T03` | `/explore` | Memuat penampang stratovolkano 3D dalam kondisi tenang dan menguji kontrol kamera orbit/reset | Model `volcano-cutaway.glb` beserta zona subduksi X-Ray termuat tanpa error; rotasi, zoom, dan tombol reset kamera berjalan mulus | P1 | **LULUS** (Desktop & Automated Test) |
| `T04` | `/explore` | Memilih ke-6 pin hotspot 3D maupun daftar komponen anatomi | Kamera bergerak fokus secara halus ke komponen terpilih; kartu dialog putih (*floating callout*) dan garis penunjuk oranye tampil akurat di dalam batas kanvas (`clamping` 16 px) serta panel detail kanan diperbarui | P1 | **LULUS** (Desktop & Unit Test `exploreData.test.ts`) |
| `T05` | `/ar` | Membuka mode **Pratinjau Penampang 3D (Non-AR)** dan menguji 4 preset kamera | Kanvas 3D menampilkan penampang gunung pada Tahap 1 (dorman, tidak langsung berjalan otomatis); tombol preset `Keseluruhan`, `Subduksi & Mantel`, `Dapur Magma & Gas`, dan `Kawah & Erupsi` memindahkan sudut pandang dengan tepat | P0 | **LULUS** (Desktop) |
| `T06` | `/ar` | Menjalankan simulasi berurutan Tahap 1 s/d Tahap 6 pada mode Pratinjau 3D | Pendaran shader magma naik bertahap (`uMagmaLevel` `0.0 → 0.95`), X-Ray subduksi & sulur magma aktif, kubah pendidihan & uap panas muncul di Tahap 3–4, turbulensi gas di Tahap 5, serta gelombang seismik, *micro-shake*, dan asap tipis kawah di Tahap 6 | P0 | **LULUS** (Desktop & Unit Test `volcanoArScene.test.ts`) |
| `T07` | `/ar` | Mengamati puncak erupsi pada Tahap 7 (`ERUPSI`) | Kilatan ledakan awal muncul, puncak kawah berdeformasi menjadi kaldera (`uBlowout`), 36 pecahan batu & 24 bom vulkanik terlontar parabola 360°, kolom asap membubung, aliran lava merayap menuruni kontur lereng, dan *pyroclastic surge* aktif bersamaan | P0 | **LULUS** (Desktop & Unit Test `volcanoArScene.test.ts`) |
| `T08` | `/ar` | Menguji kontrol **Jeda**, **Lanjutkan**, lompat tahap (`1–7`, Sebelumnya/Berikutnya), **Ulangi Simulasi**, dan skala durasi | Jeda membekukan progres & gerak; Lanjutkan meneruskan dari posisi terakhir; lompat tahap bertransisi halus dengan `lerp`; Ulangi mengembalikan kondisi bersih ke Tahap 1; perubahan skala durasi (`0,6×–1,5×` / slider) menyesuaikan waktu tahap secara akurat | P0 | **LULUS** (Desktop & Unit Test) |
| `T09` | `/ar` | Menguji 7 SFX dan 7 narasi pada Preview 3D; periksa sinkronisasi tahap, *crossfade*, ducking, mute, replay, jeda/lanjutkan, dan reset | Audio hanya mulai melalui Mulai Simulasi, mengikuti tahap, tidak terduplikasi, berhenti saat reset, dan kegagalan aset tidak merusak simulasi visual | P0 | **LULUS** (Desktop; uji Safari iOS menunggu perangkat fisik) |
| `T10` | `/ar` | Mengunduh kartu target ekspedisi dari panel samping halaman `/ar` | Berkas `/assets/markers/volcano-target.svg` berhasil dibuka/diunduh (`HTTP 200`, `image/svg+xml`) lengkap dengan petunjuk cetak lebar 14 cm | P0 | **LULUS** (Desktop & Tunnel HTTPS) |
| `T11` | `/ar` | Menguji penolakan izin kamera atau lingkungan non-HTTPS / tanpa kamera | Aplikasi tidak mengalami *crash*; status berubah menjadi peringatan dan menampilkan pesan panduan pemulihan berbahasa Indonesia serta saran menggunakan tab Pratinjau 3D | P0 | **LULUS** (Desktop) |
| `T12` | `/ar` | Mengaktifkan **Kamera WebAR (MindAR)** pada smartphone fisik melalui HTTPS dan memindai kartu target | Browser meminta izin kamera belakang, umpan video tampil penuh di viewport, status berubah ke **Target terdeteksi**, dan grup 3D `getSimulationRoot()` tertambat stabil mengikuti pergerakan kartu `volcano.mind` | P0 | **MENUNGGU VALIDASI PERANGKAT FISIK** (integrasi kode tersedia) |
| `T13` | `/ar` | Menjalankan simulasi 7 tahap, narasi, dan SFX pada Kamera WebAR; menguji jeda/lanjutkan, reset, replay, mute, perpindahan tahap, serta target hilang | Tidak ada audio sebelum Mulai Simulasi; narasi dan SFX mengikuti tahap tanpa duplikasi; jeda/target hilang menyimpan posisi, reset menghentikan audio, dan target terdeteksi kembali memerlukan Lanjutkan manual | P0 | **MENUNGGU VALIDASI PERANGKAT FISIK** (integrasi kode tersedia; belum diuji pada HP) |
| `T14` | `/mitigation` | Menguji interaksi 4 tingkat status PVMBG, tab 3 fase keselamatan, 6 kartu tanda alam, 5 kartu bahaya, dan pranala resmi | Pergantian status Level I–IV dan tab Pra/Saat/Pasca-Erupsi memperbarui materi dengan benar; ke-6 kartu deteksi dini dan 5 kartu bahaya tampil lengkap; tautan MAGMA Indonesia & BNPB valid | P1 | **LULUS** (Desktop & Unit Test `mitigationContent.test.ts`) |
| `T15` | Global | Menguji tata letak responsif pada lebar layar seluler (`320 px` – `430 px`) dan tablet (`768 px`) | Tidak terdapat *horizontal overflow*, kartu penjelasan Non-AR terlihat dan dapat digulir pada viewport ponsel, kartu detail `/explore` tetap tersedia tanpa menutupi model, *floating callout* desktop/tablet ter-clamp, dan seluruh tombol kontrol mudah disentuh | P0 | **LULUS** (Simulasi Viewport; verifikasi akhir bersama `T12`–`T13`) |
| `T16` | `/ar` Non-AR | Menguji kamera sinematik bertahap, pause/resume, hold pointer, navigasi, reset, dan ukuran callout | Kamera mengikuti anchor anatomi yang ada dalam tujuh komposisi, berhenti saat jeda/hold, meneruskan dengan transisi halus setelah dilepas, dan reset ke wide; OrbitControls tetap aktif serta mode AR tidak berubah | P0 | **UNIT TEST LULUS**; interaksi visual browser belum diuji |

---

## 4. Kriteria Penerimaan Khusus

### 4.1 Kriteria Penerimaan Animasi & Simulasi
- Perubahan visual terjadi secara kontinu berbasis waktu (*delta time*) melalui shader GLSL dan pembaruan buffer partikel, bukan pergantian gambar statis.
- Transisi antar-tahap berlangsung mulus menggunakan interpolasi tanpa loncatan patah, dan tombol **Ulangi Simulasi** menghasilkan kondisi awal Tahap 1 yang deterministik.

### 4.2 Kriteria Penerimaan WebAR pada Smartphone Fisik
Pengalaman WebAR baru dinyatakan lulus penuh apabila pada minimal satu perangkat smartphone nyata terbukti bahwa:
1. Izin kamera diminta secara sah melalui HTTPS ketika tombol **Mulai kamera** ditekan.
2. Umpan kamera belakang tampil proporsional di dalam bingkai pemindai.
3. Kartu target `volcano-target.svg` (cetak fisik ~14 cm atau layar kedua) berhasil dikenali oleh `volcano.mind`.
4. Grup objek 3D dari `VolcanoArScene.getSimulationRoot()` berdiri tepat di atas kartu dengan orientasi Y-up yang benar dan mengikuti translasi/rotasi kartu.
5. Pengendali 7 tahap, kartu keterangan komponen AR, dan audio tetap responsif selama sesi pelacakan berlangsung.

---

## 5. Templat Pencatatan Uji Perangkat Fisik (Diisi pada Fase 6)

| Tanggal | Perangkat & OS | Peramban & Versi | Jenis Koneksi HTTPS | Skenario (`T12`/`T13`/`T09`) | Hasil & Rata-rata Kelancaran | Bukti (Foto/Video) |
|---|---|---|---|---|---|---|
| *(Diisi saat uji fisik)* | *(Mis. Android 14 / iOS 18)* | *(Chrome / Safari)* | *(Quick Tunnel / Hosting)* | `T12`, `T13`, `T09`, `T15` | *(PASS / FAIL beserta catatan)* | *(Tautan berkas bukti)* |

## 6. Klasifikasi Tingkat Keparahan Temuan (Bug Severity)
- **Critical:** Aplikasi gagal dimuat, *crash* WebGL/memori, atau seluruh route utama tidak dapat diakses.
- **High:** Kamera WebAR gagal menambatkan objek pada kartu target, kontrol simulasi 7 tahap macet, atau model penampang `.glb` gagal dirender.
- **Medium:** Salah satu berkas audio gagal bertransisi, posisi *floating callout* kurang presisi pada rasio layar tertentu, atau penurunan FPS moderat.
- **Low:** Ketidaksempurnaan spasi tipografi minor yang tidak menghambat keterbacaan materi maupun pengoperasian kontrol.

---

## 7. Catatan Verifikasi Integrasi AR (17 Desember 2026) — Bukan Uji Perangkat Fisik

Diuji pada Chromium headless (viewport 390×844) dengan **kamera tiruan** berupa gambar kartu `volcano-target.svg`:

- Target terdeteksi dan grup `getSimulationRoot()` tampil di atas kartu (Tahap 1 dan Tahap 7).
- Target terdeteksi kembali setelah berpindah ke Pratinjau 3D lalu ke Kamera WebAR.

**Belum diuji:** kamera belakang ponsel, kestabilan pelacakan, target hilang, FPS, dan audio. `T12` dan `T13` tetap **MENUNGGU VALIDASI PERANGKAT FISIK**.
