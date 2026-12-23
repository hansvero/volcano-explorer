# 00 — Project Overview

## 1. Identitas Proyek
- **Nama Aplikasi:** Volcano Explorer
- **Judul Akademik:** Pengembangan Volcano Explorer sebagai Media Pembelajaran Interaktif Simulasi Erupsi Gunung Berapi Berbasis Web Augmented Reality (WebAR)
- **Jenis Sistem:** Aplikasi edukasi vulkanologi interaktif berbasis web
- **Bidang Kajian:** Multimedia interaktif, visualisasi grafika 3D, simulasi proses geologi, dan Web Augmented Reality
- **Komposisi Tim:** 2 anggota pengembang
- **Periode Pengerjaan:** 10–26 Desember 2026
- **Pembaruan Terakhir:** 23 Desember 2026
- **Versi Dokumen:** 2.0

## 2. Latar Belakang
Fenomena gunung berapi melibatkan struktur bawah permukaan, dinamika tekanan magma, serta potensi bahaya vulkanik yang tidak dapat diamati secara langsung di lapangan. Media pembelajaran konvensional berbasis teks dan ilustrasi dua dimensi kerap menyulitkan pelajar dalam membangun pemahaman spasial mengenai keterkaitan antara penunjaman lempeng tektonik, akumulasi dapur magma, hingga kejadian erupsi di kawah puncak.

**Volcano Explorer** dikembangkan untuk menjembatani kesenjangan visual tersebut melalui penampang anatomi stratovolkano 3D interaktif, simulasi proses geologi 7 tahap beranimasi dengan efek suara, integrasi WebAR berbasis pelacakan gambar (*image tracking*) pada browser seluler, serta materi mitigasi bencana yang mengacu pada pedoman resmi otoritas kebencanaan Indonesia.

## 3. Tujuan Proyek
1. Menyediakan media pembelajaran gunung berapi berbasis web yang dapat diakses langsung melalui peramban modern tanpa instalasi aplikasi tambahan.
2. Menampilkan penampang anatomi stratovolkano 3D beserta zona subduksi dan mantel bumi melalui enam titik eksplorasi interaktif.
3. Menyajikan simulasi proses geologi 7 tahap dari kondisi dorman hingga erupsi puncak lengkap dengan perubahan shader termal, sistem partikel prosedural, dan efek suara kontekstual.
4. Menyediakan kontrol interaksi langsung bagi pengguna berupa rotasi dan fokus kamera 3D, pemilihan komponen anatomi, pengendali jalannya tahapan simulasi, pengaturan durasi, serta kontrol audio.
5. Menghadirkan pengalaman WebAR pada smartphone melalui pemindaian kartu target menggunakan kamera perangkat untuk menambatkan objek 3D di lingkungan nyata.
6. Mengenalkan empat tingkat status aktivitas gunung api, enam tanda alam deteksi dini, tiga fase keselamatan, dan lima jenis bahaya vulkanik berdasarkan rujukan resmi PVMBG dan BNPB.

## 4. Sasaran Pengguna
Pelajar sekolah menengah, mahasiswa, tenaga pendidik geografi/kebumian, serta masyarakat umum yang membutuhkan media visual untuk memahami struktur gunung berapi, mekanisme terjadinya erupsi, dan langkah kesiapsiagaan bencana vulkanik.

## 5. Nilai Pembeda
- **Alur Pembelajaran Terstruktur:** Mengarahkan pengguna secara berurutan dari pengenalan anatomi statis (`/explore`), pengamatan dinamika proses erupsi 7 tahap (`/ar`), hingga kesiapsiagaan bencana (`/mitigation`).
- **Konsistensi Model Penampang Tunggal:** Memanfaatkan satu model penampang stratovolkano 3D terpadu yang diperkaya visualisasi X-Ray zona subduksi di bawah alas gunung baik pada ruang eksplorasi maupun ruang simulasi.
- **Dialog Kontekstual Langsung pada Ruang 3D:** Halaman eksplorasi menyorot tiap bagian anatomi dengan pergerakan fokus kamera halus dan kartu dialog melayang (*floating callout*) bergaris penunjuk langsung ke koordinat objek 3D.
- **Simulasi Multi-Indra 7 Tahap:** Menggabungkan perubahan shader magma bertingkat, deformasi kaldera puncak, efek partikel erupsi, dan tujuh rekaman efek suara yang berganti secara halus (*crossfade*).
- **Keterhubungan Sains dan Mitigasi:** Setiap tingkat status gunung api (Level I–IV PVMBG) dan tanda alam deteksi dini dikaitkan secara eksplisit dengan tahapan proses geologi pada simulasi 3D/WebAR.

## 6. Ruang Lingkup Sistem
### Termasuk dalam Ruang Lingkup (4 Halaman Aktif)
1. **Beranda (`/`)** — Tata letak editorial pengantar proses vulkanik dengan kanvas ilustrasi lanskap geometris gunung berapi, daftar navigasi ruang belajar `01–03`, serta kredit lisensi dan rujukan resmi.
2. **Eksplorasi Anatomi 3D (`/explore`)** — Penampang 3D stratovolkano dan zona subduksi dalam kondisi tenang dengan 6 titik interaksi (*3D-to-2D projected hotspots*), *smooth camera focus*, kartu dialog putih melayang (*floating callout*), dan panel detail komponen.
3. **WebAR & Simulasi Geologi 7 Tahap (`/ar`)** — Pengalaman ganda yang memadukan mode **Pratinjau Penampang 3D (Non-AR)** dan mode **Kamera WebAR (MindAR)** menggunakan kartu target `volcano.mind`, pengendali simulasi 7 tahap, shader GLSL prosedural, sistem partikel erupsi, serta 7 efek suara berbasis Web Audio API.
4. **Edukasi Mitigasi (`/mitigation`)** — Selector interaktif 4 tingkat status gunung api PVMBG, tab 3 fase keselamatan (Pra-Erupsi, Saat Erupsi, Pasca-Erupsi), 6 kartu deteksi dini tanda alam, 5 kartu bahaya vulkanik, dan pranala resmi MAGMA Indonesia serta BNPB.
5. **Dokumentasi Teknis & Registrasi Aset** — Spesifikasi rekayasa pada folder `docs/` dan pencatatan sumber/hak penggunaan aset pada `assets-documentation/`; informasi yang belum terbukti ditandai belum terverifikasi.

### Di Luar Ruang Lingkup
- Halaman simulasi skematis 5 tahap terpisah (`/simulation`), checklist tas siaga berbasis penyimpanan lokal, dan modul kuis evaluasi (`/quiz`) — seluruhnya telah dikeluarkan agar fokus pengalaman terpusat pada 4 halaman inti di atas.
- Prediksi waktu erupsi gunung berapi nyata atau sistem peringatan dini operasional.
- Pengganti pengumuman resmi dari PVMBG (Badan Geologi Kementerian ESDM) maupun BNPB/BPBD.
- Pemodelan dinamika fluida geofisika berbasis perhitungan numerik skala lapangan.
- Sistem akun pengguna, basis data eksternal, atau pengumpulan data pribadi.

## 7. Prinsip Ilmiah
Visualisasi dalam Volcano Explorer merupakan penyederhanaan edukatif untuk memperjelas hubungan sebab-akibat geologi dan tidak mewakili urutan tunggal yang pasti terjadi pada setiap gunung berapi. Karakteristik letusan, viskositas magma, durasi krisis seismik, serta gejala permukaan sangat bervariasi antar gunung api. Materi aplikasi membedakan secara tegas antara **magma** (lelehan batuan di bawah permukaan), **lava** (magma yang mengalir di permukaan), **abu vulkanik** (fragmen batuan/gelas halus hasil fragmentasi, bukan asap pembakaran), **lontaran batu/bom vulkanik**, **aliran piroklastik (awan panas)**, dan **lahar**.

## 8. Batasan dan Asumsi Operasional
- Aplikasi dijalankan pada peramban web modern yang mendukung WebGL 2, ES Modules, dan Web Audio API (Chrome, Safari, Edge, atau Firefox terbaru).
- Mode Kamera WebAR membutuhkan perangkat dengan kamera belakang, dukungan `navigator.mediaDevices.getUserMedia`, serta konteks jaringan aman (*HTTPS* atau `localhost`).
- Beban partikel dan resolusi piksel dibatasi secara adaptif agar tetap ringan pada perangkat seluler kelas menengah.
- Setiap aset memiliki catatan sumber dan status hak pakai di `assets-documentation/ASSET-REGISTER.md`; informasi yang belum didukung bukti ditandai belum terverifikasi.

## 9. Kriteria Keberhasilan Proyek
- Keempat route aktif (`/`, `/explore`, `/ar`, `/mitigation`) berfungsi penuh, responsif di desktop maupun seluler, serta bebas dari tautan rusak.
- Simulasi geologi 7 tahap dan sistem audio pada `/ar` merespons seluruh interaksi pengguna (Mulai, Jeda, Lanjutkan, pilih tahap 1–7, Ulangi, pengatur durasi, dan bisu/suara).
- Pemilihan 6 komponen anatomi pada `/explore` menggerakkan fokus kamera dan menampilkan *floating callout* serta panel penjelasan secara akurat.
- Integrasi akhir grup simulasi (`VolcanoArScene.getSimulationRoot()`) pada `anchor.group` MindAR berhasil divalidasi langsung menggunakan kamera smartphone fisik melalui koneksi HTTPS.
- Seluruh dokumen rekayasa di `docs/` dan registrasi lisensi aset di `assets-documentation/` sinkron sepenuhnya dengan kode sumber produksi.
