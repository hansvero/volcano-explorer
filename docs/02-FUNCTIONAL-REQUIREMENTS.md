# 02 — Functional Requirements

## 1. Tujuan Dokumen
Dokumen ini mendefinisikan kebutuhan fungsional dan perilaku interaksi aktual pada seluruh halaman aktif aplikasi **Volcano Explorer**, dikelompokkan menurut prioritas inti (**P0**) dan prioritas pendukung utama (**P1**).

## 2. Peta Navigasi dan Routing Aktif
Aplikasi terdiri atas tepat **empat route aktif** yang diakses melalui bilah navigasi global (`SiteLayout`):

| Route | Nama Halaman | Label Navigasi | Prioritas | Status Implementasi |
|---|---|---|---|---|
| `/` | Beranda | `Beranda` | P0 | Aktif & Selesai |
| `/explore` | Eksplorasi Anatomi 3D | `Eksplorasi` | P1 | Aktif & Selesai |
| `/ar` | WebAR & Simulasi Geologi 7 Tahap | `WebAR` | P0 | Aktif (Pratinjau 3D & Audio selesai; penambatan akhir `anchor.group` MindAR pada tahap integrasi) |
| `/mitigation` | Edukasi Mitigasi Bencana Vulkanik | `Mitigasi` | P1 | Aktif & Selesai |

*Catatan perubahan ruang lingkup:* Route simulasi skematis 5 tahap lama (`/simulation`), model aset lama (`volcano.glb` dan `volcano-cross-section.glb`), fitur checklist tas siaga, serta halaman kuis (`/quiz`) telah dihapus dari produk agar seluruh pengalaman terpusat pada empat halaman di atas. Akses ke path yang tidak terdaftar ditangani oleh halaman `NotFoundPage` dengan tautan kembali ke Beranda.

---

## 3. Spesifikasi Fungsional per Halaman

### 3.1 Halaman Beranda (`/`) — P0
- **Header & Navigasi Global:** Menampilkan marka identitas `VOLCANO EXPLORER` serta menu navigasi responsif menuju `Beranda`, `Eksplorasi`, `WebAR`, dan `Mitigasi` (dilengkapi tombol menu lipat pada layar seluler).
- **Hero Editorial & Ilustrasi Geometris:** Menampilkan tajuk utama *"Memahami Gunung Api dari Dalam ke Permukaan"*, ringkasan fungsi platform, dua tombol aksi utama (**Mulai Eksplorasi 3D** menuju `/explore` dan **Buka WebAR & Simulasi** menuju `/ar`), serta kanvas visualisasi lanskap gunung berapi bergaya vektor geometris (`HeroVolcanoLandscapeCanvas`).
- **Pengantar Naratif Vulkanologi:** Menyajikan penjelasan ringkas mengenai keterkaitan dinamika lempeng bawah kerak bumi, akumulasi magma, tekanan gas, dan kesiapsiagaan bencana sebelum pengguna memilih modul belajar.
- **Tiga Ruang Pembelajaran (`01`–`03`):** Menyajikan daftar bernomor terstruktur menuju:
  - `01` — **Eksplorasi Struktur** (`/explore`)
  - `02` — **WebAR & Simulasi 7 Tahap** (`/ar`)
  - `03` — **Edukasi Mitigasi** (`/mitigation`)
- **Footer Kredit & Rujukan:** Mencantumkan atribusi pembuat efek suara Creative Commons / Domain Publik dari Wikimedia Commons beserta pranala langsung ke portal resmi **PVMBG (MAGMA Indonesia)** dan **BNPB**.

### 3.2 Halaman Eksplorasi Anatomi 3D (`/explore`) — P1
- **Penampang 3D Kondisi Tenang:** Memuat model penampang stratovolkano (`public/assets/models/volcano-meshy-cutaway.glb`) beserta struktur X-Ray zona subduksi dan mantel bawah permukaan menggunakan mode eksplorasi statis (`setExplorationMode(true)`), tanpa menjalankan ledakan atau partikel erupsi.
- **Kontrol Kamera Interaktif:** Mendukung rotasi orbit, pembesaran (*zoom*) dengan batas jarak aman, pergeseran (*pan*) terbatas, penghentian fokus otomatis saat pengguna menggeser kamera secara manual, serta tombol **Lihat Keseluruhan / Reset Kamera**.
- **Enam Titik Interaksi (*3D-to-2D Projected Hotspots*):** Menampilkan pin bernomor `1–6` yang diproyeksikan secara *real-time* dari koordinat 3D model ke bidang layar 2D:
  1. **Kawah (*Crater*)**
  2. **Pipa Kepundan (*Main Conduit / Vent*)**
  3. **Retakan Samping (*Dike & Sill*)**
  4. **Lapisan Stratovolkano (*Strata Layers*)**
  5. **Dapur Magma (*Magma Chamber*)**
  6. **Zona Subduksi & Mantel (*Subduction Zone & Mantle*)**
- **Fokus Kamera Halus & Kartu Dialog Melayang (*Floating Callout*):**
  - Memilih pin di ruang 3D maupun tombol pada daftar komponen menggerakkan kamera secara halus (*smooth interpolation*) menyorot bagian anatomi terpilih.
  - Menampilkan kartu dialog putih kontras tinggi langsung di dalam viewport 3D, terhubung ke pin aktif menggunakan garis penunjuk (*leader line*) SVG berwarna oranye, dilengkapi pembatasan tepi layar otomatis (*viewport auto-clamping* 16 px), penyembunyian otomatis bila titik berada di belakang kamera, serta tombol tutup (`×`).
- **Panel Detail Anatomi:** Menampilkan nomor urut, nama komponen bahasa Indonesia, istilah geologi internasional, penjelasan fungsi struktur, fakta ilmiah pendukung, serta tombol navigasi **Sebelumnya** dan **Berikutnya**.

### 3.3 Halaman WebAR & Simulasi Geologi 7 Tahap (`/ar`) — P0
Halaman `/ar` menyatukan mode **Kamera WebAR (MindAR)** dan mode **Pratinjau Penampang 3D (Non-AR)** di atas satu pengendali `GeologicalSimulationController`:
- **Pengalih Mode Tampilan:** Tab di atas viewport memungkinkan perpindahan aman antara **Kamera WebAR (MindAR)** dan **Pratinjau Penampang 3D (Non-AR)**. Berpindah ke Pratinjau 3D otomatis mematikan stream kamera aktif dan melepaskan elemen DOM video MindAR.
- **Preset Kamera Pratinjau 3D:** Pada mode Non-AR tersedia empat tombol sudut pandang cepat: `Keseluruhan`, `Subduksi & Mantel`, `Dapur Magma & Gas`, serta `Kawah & Erupsi`.
- **Urutan Simulasi Geologi 7 Tahap:**
  1. **Tahap 1 — Kondisi Awal Gunung Berapi (`NORMAL`)**
  2. **Tahap 2 — Proses Pembentukan Magma (`PEMBENTUKAN_MAGMA`)**
  3. **Tahap 3 — Pergerakan Magma Menuju Kerak Bumi (`PERGERAKAN_MAGMA`)**
  4. **Tahap 4 — Akumulasi Magma di Dapur Magma (`AKUMULASI_MAGMA`)**
  5. **Tahap 5 — Peningkatan Tekanan dan Eksolusi Gas (`PENINGKATAN_TEKANAN`)**
  6. **Tahap 6 — Aktivitas Vulkanik Menjelang Erupsi (`AKTIVITAS_VULKANIK`)**
  7. **Tahap 7 — Erupsi Gunung Berapi (`ERUPSI`)**
- **Visualisasi Shader & Efek Prosedural:** Mencakup auto-masking kenaikan level dan panas magma (`uMagmaLevel`, `uHeat`), pergolakan magma FBM (`uChurn`), kubah lava mendidih di permukaan dapur magma, uap panas pipa kepundan, hologram X-Ray lempeng subduksi & zona pelelehan mantel, sulur suplai magma bergelombang, gelombang seismik melingkar, getaran mikro tubuh gunung, ledakan awal (*initial blast*), deformasi puncak kawah menjadi kaldera (*crater blowout* `uBlowout`), 36 pecahan batu (*rock debris*), 24 bom vulkanik pijar, aliran lava lereng progresif, kolom asap/abu erupsi, dan *pyroclastic surge*.
- **Sistem Audio 7 Tahap (`VolcanoAudioManager`):** Memutar 7 berkas `.mp3` sesuai tahap aktif dengan *crossfade* 1 detik, pembukaan kunci (*unlock*) `AudioContext` pada interaksi pertama pengguna (kompatibel Safari iOS & Chrome Android), *fade out* halus saat jeda, penanganan gagal muat non-fatal, serta tombol ikon bisu/suara (`🔊 / 🔇`) di pojok kanan atas viewport.
- **Kontrol Simulasi & Durasi:** Menyediakan indikator progres tahap & progres total, 7 tombol pemilih tahap langsung, tombol **Mulai Simulasi**, **Jeda**, **Lanjutkan**, **Tahap Sebelumnya**, **Tahap Berikutnya**, **Ulangi Simulasi**, serta pengatur kecepatan durasi tahap (`Cepat 0,6×`, `Standar 1,0×`, `Detail 1,5×`, dan *range slider* `0,5×–2,0×`). Simulasi **tidak dimulai otomatis** sebelum pengguna menekan tombol mulai.
- **Panel Penjelasan Ilmiah & Kartu Target AR:** Menampilkan judul tahap, hubungan sebab-akibat geologi, penjelasan ilmiah, catatan batas interpretasi, dan daftar indikator visual aktif di luar area kanvas agar tidak menutupi model 3D. Di sisi samping terdapat pratinjau serta tombol unduh kartu target `volcano-target.svg` beserta panduan pencetakan lebar 14 cm.
- **Siklus Hidup Kamera WebAR & Penanganan Galat:** Kamera hanya diaktifkan ketika pengguna menekan **Mulai kamera** (`Mulai kamera`, `Hentikan kamera`, `Reset kamera`), menjeda simulasi otomatis saat kartu target keluar dari bidikan kamera (`onTargetLost`), serta menampilkan pesan pemulihan yang jelas untuk izin kamera ditolak (`NotAllowedError`), kamera tidak ditemukan (`NotFoundError`), atau koneksi non-HTTPS.

### 3.4 Halaman Edukasi Mitigasi (`/mitigation`) — P1
- **Bagian 01 — Indikator 4 Tingkat Status Gunung Api (PVMBG):** Tombol pemilih interaktif untuk **Level I (Normal)**, **Level II (Waspada)**, **Level III (Siaga)**, dan **Level IV (Awas)** yang menampilkan arti status, tanda aktivitas pemantauan, rekomendasi tindakan masyarakat, serta keterkaitannya dengan tahapan simulasi di `/ar`.
- **Bagian 02 — Panduan 3 Fase Keselamatan:** Navigasi tab interaktif untuk langkah kesiapsiagaan **Pra-Erupsi (Persiapan)**, **Saat Erupsi (Tindakan Darurat)**, dan **Pasca-Erupsi (Pemulihan)**.
- **Bagian 03 — Deteksi Dini Tanda Alam Menjelang Erupsi:** Grid enam kartu edukatif bergambar ikon vektor (peningkatan suhu mata air/kawah, vegetasi sekitar puncak mengering, satwa liar turun lereng, bau gas belerang menyengat, peningkatan gempa vulkanik terasa, dan suara gemuruh bawah permukaan) yang masing-masing dilengkapi label keterkaitan tahap geologi.
- **Bagian 04 — Kenali 5 Jenis Bahaya Vulkanik:** Kartu penjelasan terpisah dengan ilustrasi ikon untuk **Awan Panas (*Pyroclastic Flow*)**, **Hujan Abu Vulkanik**, **Aliran Lava**, **Lahar Hujan / Lahar Dingin**, dan **Gas Vulkanik Beracun**.
- **Rujukan Otoritas Resmi & Tautan Lintas Modul:** Menyediakan tautan eksternal terverifikasi ke **MAGMA Indonesia (PVMBG — Badan Geologi ESDM)** dan **BNPB**, serta tombol navigasi menuju simulasi di `/ar`.

---

## 4. Kebutuhan Non-Fungsional
- **Responsivitas Lintas Perangkat:** Tata letak beradaptasi mulus dari lebar layar seluler `320 px` hingga monitor desktop lebar tanpa *horizontal overflow*; seluruh tombol interaktif utama memiliki tinggi sentuh memadai (`≥ 36–44 px`).
- **Efisiensi Performa Seluler:** Rasio piksel renderer dibatasi maksimal `1.75`, geometri partikel menggunakan `BufferGeometry` pra-alokasi dan `InstancedMesh` tanpa alokasi objek baru per *frame*, serta tanpa *post-processing* berat.
- **Ketahanan Terhadap Kegagalan Aset:** Kegagalan pemuatan salah satu berkas audio tidak menghentikan jalannya simulasi visual 3D maupun pelacakan kamera WebAR.
- **Aksesibilitas & Gerak Terbatas:** Menggunakan atribut ARIA (`role="tablist"`, `role="progressbar"`, `aria-live="polite"`, `aria-pressed`), indikator fokus papan ketik yang jelas, serta penghormatan preferensi `prefers-reduced-motion`.
- **Privasi Pengguna:** Umpan video kamera WebAR hanya diproses secara lokal di memori browser untuk pelacakan gambar MindAR dan tidak pernah direkam, disimpan, maupun dikirim ke peladen mana pun.
