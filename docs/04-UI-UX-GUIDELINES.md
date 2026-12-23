# 04 — UI/UX Guidelines

## 1. Arah Desain Visual
**Editorial Scientific Exploration in Volcanic Dark Mode.**

Antarmuka **Volcano Explorer** dirancang menyerupai publikasi ekspedisi ilmiah modern berlatar gelap (*editorial dark mode*). Desain mengutamakan keterbacaan tipografi, kontras tinggi terhadap pendaran termal model 3D, penomoran bagian yang terstruktur (`01`, `02`, `03`), serta kontrol interaktif yang bersih tanpa ornamen dekoratif berlebihan.

## 2. Identitas Warna (Design Tokens Aktual)
Seluruh komponen mengacu pada variabel CSS global yang didefinisikan pada `src/styles/global.css` beserta warna permukaan khusus komponen interaktif:

| Token CSS / Peran | Nilai Hex | Penggunaan Aktual |
|---|---|---|
| `--color-charcoal` | `#171717` | Latar belakang utama halaman dan kerangka aplikasi |
| `--color-surface` | `#262626` | Permukaan panel, kartu materi, dan bilah kontrol sekunder |
| Deep Panel Surface | `#1D1C1B` / `#151413` | Bingkai viewport 3D/AR, kartu penjelasan tahap, dan kartu target |
| `--color-orange` | `#F97316` | Tombol aksi primer (CTA), indikator tahap aktif, garis aksen, dan titik pin |
| `--color-orange-light` | `#FB923C` | Sorotan hover, *outline* fokus keyboard, label monospasi, dan garis penunjuk |
| `--color-cream` | `#F5F0E8` | Warna teks utama, judul halaman, dan angka editorial pada latar gelap |
| `--color-muted` | `#A39D94` | Teks pendukung, keterangan meta, dan kredit sekunder |
| Callout White | `#FFFFFF` | Latar kartu dialog melayang (*floating callout*) berkontras tinggi pada `/explore` (teks gelap `#181615`) |
| Status PVMBG | Hijau / Kuning / Oranye / Merah | Penanda visual spesifik Level I Normal, Level II Waspada, Level III Siaga, dan Level IV Awas pada `/mitigation` |

## 3. Sistem Tipografi
Aplikasi menggunakan tiga tumpukan huruf sistem (*system font stacks*) tanpa membebani waktu muat jaringan dengan unduhan berkas *web font* eksternal:
- **Display Serif (`--font-display`: `Georgia, 'Times New Roman', serif`):** Digunakan untuk judul hero (`h1`), judul halaman utama, dan tajuk kartu informasi guna menghadirkan karakter editorial akademik yang tegas.
- **Body Sans-Serif (`--font-body`: `'Segoe UI', Arial, sans-serif`):** Digunakan untuk paragraf penjelasan ilmiah, tombol kontrol, dan daftar materi mitigasi dengan tinggi baris longgar (`line-height: 1.65–1.78`).
- **Technical Monospace (`--font-mono`: `Consolas, 'Courier New', monospace`):** Digunakan untuk label kategori (*eyebrow*), nomor urut (`01`–`04`), kode tahapan simulasi, persentase progres, serta lencana status viewport.

## 4. Navigasi Utama
Bilah navigasi atas (`SiteLayout`) bersifat ringkas dan konsisten di seluruh halaman, memuat tepat **empat menu utama**:
1. **Beranda** (`/`)
2. **Eksplorasi** (`/explore`)
3. **WebAR** (`/ar`)
4. **Mitigasi** (`/mitigation`)

Pada layar lebar, menu tampil sejajar secara horizontal dengan penanda aktif yang jelas. Pada layar tablet/seluler, menu berubah menjadi panel lipat (*collapsible drawer*) dengan tombol pengalih berlabel aksesibilitas (`aria-expanded` dan `aria-controls`).

## 5. Tata Letak per Halaman

### 5.1 Beranda (`/`)
1. **Hero Dua Kolom:** Kolom kiri memuat judul utama, ringkasan satu kalimat, dan sepasang tombol CTA menuju `/explore` (primer) serta `/ar` (sekunder); kolom kanan menampilkan kanvas ilustrasi lanskap gunung berapi geometris (`HeroVolcanoLandscapeCanvas`).
2. **Pengantar Naratif:** Bagian teks editorial berlabel *eyebrow* monospasi yang menjelaskan urgensi memahami sistem bawah permukaan gunung berapi.
3. **Daftar Tiga Ruang Pembelajaran (`01`–`03`):** Baris kartu bernomor besar menuju Eksplorasi Struktur, WebAR & Simulasi 7 Tahap, dan Edukasi Mitigasi.
4. **Footer Global:** Identitas ringkas di sisi kiri serta kredit lisensi audio Creative Commons dan rujukan PVMBG/BNPB di sisi kanan.

### 5.2 Eksplorasi Anatomi 3D (`/explore`)
1. ** Tata Letak Split Workspace:** Kolom kiri berupa viewport penampang 3D interaktif; kolom kanan berupa panel daftar 6 komponen anatomi beserta kartu detail ilmiah.
2. **Pin Hotspot 3D-ke-2D:** Enam pin bulat bernomor `1–6` melayang mengikuti proyeksi koordinat komponen saat model diputar atau diperbesar.
3. **Floating Callout Card & Leader Line:** Pada desktop dan tablet, pemilihan komponen menampilkan kartu dialog putih (`#FFFFFF`) di viewport, lengkap dengan tombol tutup (`×`) dan garis penunjuk oranye (`#F97316`). Posisi kartu di-clamp minimal `16 px` dari tepi kanvas. Pada ponsel (`≤ 600 px`), kartu dan garis overlay disembunyikan agar tidak menutupi model; kartu detail yang sama ditempatkan tepat di bawah viewer dan sebelum daftar komponen.

### 5.3 WebAR & Simulasi Geologi 7 Tahap (`/ar`)
1. **Area Visualisasi Utama:**
   - Header menyesuaikan mode aktif: mode WebAR mempertahankan judul dan deskripsi WebAR; mode Pratinjau 3D memakai label **SIMULASI GEOLOGI INTERAKTIF**, judul **Volcano Explorer**, dan deskripsi simulasi geologi.
   - Pengalih tab mode tampilan: **Kamera WebAR (MindAR)** dan **Eksplorasi 3D Interaktif**.
   - Viewport utama dengan lencana status di kiri atas, kontrol bisu/suara efek audio (`🔊 / 🔇`) yang ringkas di kanan atas tanpa menutupi model 3D, bingkai penanda pemindaian pada mode AR, serta tombol *chip* preset sudut kamera di kanan bawah pada mode Pratinjau 3D.
   - Baris status kamera/pratinjau beserta tombol kendali kamera (`Mulai kamera`, `Hentikan kamera`, `Reset kamera`).
   - **Bar narator ringkas (hanya Pratinjau 3D Non-AR):** menampilkan nomor dan judul tahap, status narasi, ulangi narasi, toggle narator, serta mute khusus narator. Bar ini tidak mengendalikan timeline.
   - **Panel Pengendali Simulasi 7 Tahap:** menampilkan perjalanan/progres keseluruhan berbasis durasi timeline aktual, grid tahap responsif (`7` kolom desktop, `4` tablet, `2` seluler), serta panel kontrol tunggal untuk mulai/jeda/lanjut, navigasi tahap, dan ulangi. Pengaturan kecepatan/durasi dan accordion sumber ditempatkan terpisah di bagian bawah.
   - Pada **Pratinjau 3D Non-AR**, kartu penjelasan mengikuti tahap aktif dan tetap tersedia saat simulasi berjalan maupun dijeda. Kartu ditempatkan di alur halaman setelah panel pengendali simulasi, di luar viewport 3D, pada desktop, tablet, dan ponsel agar tidak menutupi model. Mode AR mempertahankan penempatan kartu setelah panel pengendali.
   - Pada **Pratinjau 3D Non-AR**, workspace menggunakan lebar konten yang diperluas dan viewport yang lebih tinggi; kartu target ekspedisi dan informasi model tidak ditampilkan.
2. **Kartu Target Ekspedisi (mode Kamera WebAR saja):** Pratinjau gambar `volcano-target.svg` berasio `3:4` dengan tautan unduh langsung, langkah penggunaan bernomor `1–3`, dan keterangan atribusi teknis.

### 5.4 Edukasi Mitigasi (`/mitigation`)
1. **Header Pengantar:** Judul halaman dan penegasan bahwa panduan mengacu pada otoritas resmi kebencanaan.
2. **Empat Seksi Bernomor (`01`–`04`):**
   - `01` Selector kartu 4 tingkat status gunung api PVMBG dengan panel detail dinamis dan kotak keterkaitan tahap simulasi WebAR.
   - `02` Tab 3 fase keselamatan (Pra-Erupsi, Saat Erupsi, Pasca-Erupsi) berisi daftar langkah tindakan konkret.
   - `03` Grid responsif 6 kartu deteksi dini tanda alam berikon SVG dan berlabel tahap geologi terkait.
   - `04` Grid 5 kartu bahaya vulkanik utama lengkap dengan istilah internasional dan deskripsi karakter bahayanya.
3. **Blok Rujukan Resmi & CTA:** Tautan keluar menuju portal MAGMA Indonesia (PVMBG) dan BNPB serta ajakan kembali mengamati simulasi di `/ar`.

## 6. Prinsip Interaksi, Responsivitas & Aksesibilitas
- **Kendali Penuh di Tangan Pengguna:** Kamera WebAR maupun pemutaran simulasi/audio tidak pernah berjalan otomatis saat halaman baru dibuka; keduanya menunggu tindakan eksplisit pengguna.
- **Ukuran Sentuh Ramah Seluler:** Tombol kontrol utama memiliki tinggi minimal `40–44 px` dengan jarak antar-tombol yang mencegah salah sentuh pada pengoperasian satu tangan di ponsel.
- **Bebas Overflow Horizontal:** Seluruh tata letak diuji hingga lebar minimum `320 px`; grid tahap menyesuaikan jumlah kolom pada *breakpoint* tablet (`≤ 960 px`) dan ponsel (`≤ 600 px`), dengan tombol kontrol yang tetap mudah disentuh.
- **Aksesibilitas Keyboard & Gerak Terbatas:** Fokus elemen interaktif ditandai *outline* `2px solid var(--color-orange-light)`, perubahan status penting diumumkan melalui `aria-live="polite"`, dan aturan `@media (prefers-reduced-motion: reduce)` menonaktifkan transisi CSS berlebih bagi pengguna yang sensitif terhadap gerakan.
