# 06 — Storyboard & 7-Stage Geological Simulation Design

## 1. Konsep Naratif Pembelajaran
**Volcano Explorer** menyajikan alur pembelajaran sebab-akibat geologi yang runtut dari kedalaman litosfer hingga permukaan bumi. Setelah pengguna mengenal enam komponen anatomi statis pada halaman **Eksplorasi (`/explore`)**, pengguna beralih ke halaman **WebAR & Simulasi (`/ar`)** untuk mengamati bagaimana interaksi penunjaman lempeng tektonik di zona subduksi menghasilkan pasokan magma, meningkatkan tekanan gas di dalam dapur magma dan pipa kepundan, memicu aktivitas seismik pra-erupsi, hingga melepaskan energi pada letusan puncak.

> **Status Implementasi:** Tujuh tahap, shader, VFX, timeline, audio, dan integrasi grup `VolcanoArScene.getSimulationRoot()` dengan `anchor.group` tersedia di `/ar`. Pengujian kamera dan tracking pada smartphone fisik masih menunggu. Rancangan skematis 5 tahap (`/simulation`) sudah dikeluarkan dari aplikasi.

## 2. Diagram Alur Pengalaman Pengguna

```mermaid
flowchart LR
    B["/ — Beranda Editorial"] --> E["/explore — Eksplorasi 6 Anatomi 3D"]
    E --> S["/ar — Simulasi Geologi 7 Tahap (Pratinjau 3D & Kamera WebAR)"]
    S --> T1["1. Normal"]
    T1 --> T2["2. Pembentukan Magma"]
    T2 --> T3["3. Pergerakan Magma"]
    T3 --> T4["4. Akumulasi Dapur Magma"]
    T4 --> T5["5. Tekanan & Eksolusi Gas"]
    T5 --> T6["6. Aktivitas Vulkanik"]
    T6 --> T7["7. Erupsi Puncak"]
    T7 --> M["/mitigation — Status PVMBG, Deteksi Dini & Keselamatan"]
```

---

## 3. Matriks Terpadu Visual Prosedural & Audio 7 Tahap

Durasi baku pemutaran berurutan tanpa metadata narasi pada skala standar (`1,0×`) berjumlah **83 detik** (`8 + 12 + 11 + 11 + 12 + 13 + 16` detik). Pada Pratinjau 3D, metadata MP3 menggantikan durasi default tiap tahap; skala durasi menyesuaikan laju pemutaran narasi dan timeline, dengan jeda visual tetap tepat `2,5` detik setelahnya. Transisi bobot visual berlangsung `0,75` detik dan efek suara melakukan *crossfade* `1,0` detik antar-tahap.

| Tahap & Kode | Durasi (`1,0×`) | Target Shader (`uMagmaLevel` / `uHeat`) | Visualisasi Shader & Sistem VFX Prosedural Aktif | Berkas Audio SFX (`public/audio/`) |
|---|---|---|---|---|
| **1. Kondisi Awal (`NORMAL`)** | `8 dtk` | `0.00` / `0.0` | Piksel magma pada penampang diredupkan menjadi batuan basal dingin/dorman; siluet X-Ray mantel & lempeng subduksi tampil redup dan diam; tanpa partikel maupun getaran | `01_normal_wind.mp3` (hembusan angin pegunungan lembut) |
| **2. Pembentukan Magma (`PEMBENTUKAN_MAGMA`)** | `12 dtk` | `0.25` / `0.5` | Penampang X-Ray volume mantel & lempeng subduksi melengkung menyala tegas; garis alir & panah chevron bergerak miring ke bawah; zona pelelehan (*melting zone*) merah-oranye menyala terfokus & berdenyut dengan `PointLight` lokal | `02_subduction_rumble.mp3` (gemuruh tektonik frekuensi rendah) |
| **3. Pergerakan Magma (`PERGERAKAN_MAGMA`)** | `11 dtk` | `0.40` / `1.0` | Tiga jalur sulur `TubeGeometry` bergelombang dengan *UV scrolling* membara & partikel bara halus merambat naik menuju dasar dapur magma; dasar dapur magma mulai berpijar disertai awal gelembung & uap tipis | `03_magma_flow.mp3` (aliran fluida kental bawah permukaan) |
| **4. Akumulasi Magma (`AKUMULASI_MAGMA`)** | `11 dtk` | `0.55` / `1.5` | Dapur magma menyala penuh dan bergolak secara konvektif (`uChurn` FBM); 10 kubah lava mendidih (*boiling domes*) tumbuh-pecah dengan percikan bara; `PointLight` menerangi dinding batuan; uap panas naik menuju pipa | `04_magma_bubbling.mp3` (gejolak pendidihan & gelembung magma) |
| **5. Tekanan Gas (`PENINGKATAN_TEKANAN`)** | `12 dtk` | `0.78` / `1.9` | Pendaran magma mendesak naik mengisi pipa kepundan utama dan cabang retakan samping (*sill & dike*); partikel gas volatil (`THREE.Points`) bergerak naik secara turbulen disertai peningkatan uap panas | `05_gas_hiss.mp3` (desisan uap dan gas bertekanan tinggi) |
| **6. Aktivitas Vulkanik (`AKTIVITAS_VULKANIK`)** | `13 dtk` | `0.95` / `2.3` | Kolom magma menyala hingga mendekati bibir kawah; tubuh gunung mengalami getaran mikro (*micro-shake*); cincin gelombang seismik melingkar membesar dan memudar; kepulan asap fumarola tipis keluar dari kawah | `06_seismic_activity.mp3` (getaran gempa vulkanik & retakan batuan) |
| **7. Erupsi Gunung Berapi (`ERUPSI`)** | `16 dtk` | `1.00` / `3.0` | Kilatan ledakan awal (*initial blast* 1,8 dtk); deformasi puncak kawah menjadi cekungan kaldera (*crater blowout* `uBlowout`) & lontaran 36 pecahan batu; kolom asap/abu membubung; 24 bom vulkanik & percikan api parabola 360°; 3 jalur aliran lava lereng progresif; serta *pyroclastic surge* | `07_eruption_boom.mp3` (dentuman ledakan & gemuruh erupsi puncak) |

---

## 4. Rincian Perilaku Naratif per Tahap

### Tahap 1 — Kondisi Awal Gunung Berapi (`NORMAL`)
- **Proses Geologi:** Gunung berapi memiliki struktur berlapis, rekahan internal, dan ruang penyimpanan magma di bawah permukaan yang berada pada keadaan tenang sebelum masuknya suplai lelehan baru.
- **Perilaku Visual & Audio:** Custom shader pada `volcano-cutaway.glb` meredupkan warna magma bawaan tekstur menjadi batuan beku gelap. Di bawah alas hitam, siluet X-Ray mantel dan lempeng subduksi tampil redup tanpa gerakan. Suara latar memutar hembusan angin pegunungan lembut.

### Tahap 2 — Proses Pembentukan Magma (`PEMBENTUKAN_MAGMA`)
- **Proses Geologi:** Penunjaman lempeng samudra ke bawah kerak memicu gesekan serta pelepasan fluida volatil yang menurunkan titik lebur batuan baji mantel, menghasilkan peleburan sebagian (*partial melting*).
- **Perilaku Visual & Audio:** Lempeng subduksi X-Ray menampilkan tepi bercahaya tipis serta animasi garis alir dan panah chevron miring ke kanan bawah. Tepat pada zona gesekan tengah lempeng, muncul pendaran panas merah-oranye yang membesar dan berdenyut. Audio berganti secara *crossfade* ke gemuruh tektonik rendah.

### Tahap 3 — Pergerakan Magma Menuju Kerak Bumi (`PERGERAKAN_MAGMA`)
- **Proses Geologi:** Lelehan silikat memiliki massa jenis lebih rendah daripada batuan mantel padat di sekelilingnya sehingga gaya apung (*buoyancy*) mendorong magma merambat naik melalui celah litosfer.
- **Perilaku Visual & Audio:** Tiga sulur `TubeGeometry` bergelombang menghubungkan titik pelelehan mantel menuju tengah bawah dapur magma dengan animasi *UV scrolling* membara dan 32 partikel bara halus yang bergerak naik. Bagian dasar dapur magma pada penampang mulai menyala hangat, diiringi efek suara aliran magma bawah tanah.

### Tahap 4 — Akumulasi Magma di Dapur Magma (`AKUMULASI_MAGMA`)
- **Proses Geologi:** Magma tertahan pada lapisan kerak tertentu dan berkumpul di dalam dapur magma, meningkatkan volume lelehan, suhu, dan konveksi termal internal.
- **Perilaku Visual & Audio:** Seluruh ruang dapur magma berpendar terang dengan pergolakan urat magma (`uChurn`), sepuluh kubah gelembung lava (*InstancedMesh*) yang menggelembung dan pecah bersama percikan bara, pantulan `PointLight` oranye-merah ke dinding batuan penampang, serta uap panas yang mulai terangkat. Suara pendidihan magma aktif diputar.

### Tahap 5 — Peningkatan Tekanan dan Eksolusi Gas (`PENINGKATAN_TEKANAN`)
- **Proses Geologi:** Penurunan tekanan keliling saat magma naik membuat gas terlarut ($\text{H}_2\text{O}$, $\text{CO}_2$, $\text{SO}_2$) mengalami eksolusi menjadi gelembung gas yang mendesak magma ke saluran atas dan retakan cabang.
- **Perilaku Visual & Audio:** Shader menyalakan pipa kepundan utama beserta cabang *sill* dan *dike*. Sebanyak 76 partikel gas semi-transparan bergerak naik dengan goyangan turbulen sinusoidal sepanjang saluran pipa disertai uap panas yang kian pekat dan suara desisan gas bertekanan.

### Tahap 6 — Aktivitas Vulkanik Menjelang Erupsi (`AKTIVITAS_VULKANIK`)
- **Proses Geologi:** Desakan magma dan gas ke dekat permukaan memicu retakan batuan (gempa vulkanik), deformasi mikro tubuh gunung, serta peningkatan pelepasan gas fumarola di kawah.
- **Perilaku Visual & Audio:** Pendaran saluran magma mencapai bibir kawah. Grup model mengalami getaran mikro (*micro-shake*), empat cincin gelombang seismik memancar melingkar lalu memudar di sekitar tubuh gunung, dan 44 partikel asap tipis membubung dari mulut kawah. Audio memperdengarkan gemuruh seismik dan retakan batuan.

### Tahap 7 — Erupsi Gunung Berapi (`ERUPSI`)
- **Proses Geologi:** Ketika tekanan internal melampaui kekuatan batuan penutup kawah, ekspansi gas eksplosif menghancurkan sumbat kawah, melontarkan fragmen batuan dan bom pijar, mengangkat kolom abu, serta mengalirkan lava ke lereng.
- **Perilaku Visual & Audio:**
  1. **Ledakan Pembuka & Deformasi Kaldera:** Kilatan cahaya ledakan awal selama `1,8` detik diikuti perubahan bentuk geometri puncak kawah menjadi cekungan kaldera hangus berpijar (`uBlowout` dalam `0,65` detik) serta semburan 36 pecahan batu (*Dodecahedron InstancedMesh*) berlintasan parabola 360°.
  2. **Kolom Erupsi & Material Balistik:** 160 partikel awan asap/abu membubung dan melebar membentuk payung erupsi, diiringi 24 bongkahan bom vulkanik pijar dan 108 percikan api bergravitasi.
  3. **Aliran Lava & Awan Panas Lereng:** Tiga jalur `TubeGeometry` mengalir secara progresif (`0 → 1`) menempel mengikuti kontur lereng gunung bersama 72 partikel *pyroclastic surge* yang menyapu lereng atas, disinkronkan dengan dentuman audio erupsi puncak.

---

## 5. Spesifikasi Interaksi dan Sinkronisasi Kontrol
- **Mulai Manual Wajib:** Baik saat membuka Pratinjau 3D maupun saat kartu target baru terdeteksi oleh kamera MindAR, simulasi tetap berada pada kondisi siap (`idle` di Tahap 1) hingga pengguna menekan **Mulai Simulasi** atau memilih tahap.
- **Kontrol Pemutaran Lengkap:**
  - **Mulai Simulasi:** Pada Pratinjau 3D maupun Kamera WebAR, satu aksi ini memulai timeline, narasi, dan efek suara tahap aktif. Membuka halaman, mengaktifkan kamera, atau mendeteksi marker tidak memutar audio.
  - **Jeda & Lanjutkan:** Membekukan waktu tahapan dan gerak simulasi serta menjeda narasi dan efek suara. Lanjutkan meneruskan timeline dan audio dari posisi terakhir; kehilangan marker otomatis menjeda simulasi WebAR dan pengguna melanjutkannya secara manual setelah marker terdeteksi kembali.
  - **Navigasi Tahap Langsung (`1–7`, Sebelumnya, Berikutnya):** Narasi dan efek suara mengikuti tahap terpilih tanpa pemicu ganda; navigasi yang menjeda simulasi tetap diam sampai pengguna melanjutkan.
  - **Putar Ulang Narasi:** Mengulang audio tahap aktif saja; tidak mengubah waktu, status, atau progres simulasi.
  - **Toggle narator dan mute:** Menonaktifkan narator tidak menghentikan timeline; mute hanya membisukan narator. Kegagalan pemuatan/pemutaran MP3 tidak menghentikan progres simulasi.
  - **Ulangi Simulasi:** Menghentikan audio dan mengembalikan seluruh bobot shader (`uMagmaLevel = 0`, `uHeat = 0`, `uBlowout = 0`), posisi getaran, progres lava, serta pemicu pecahan batu kembali bersih ke Tahap 1.
  - **Audio ducking:** Efek suara direndahkan menjadi `20%` selama narasi terdengar dan volumenya dipulihkan bertahap setelah narasi selesai.
  - **Pengatur Skala Durasi:** Mempercepat atau memperlambat durasi tiap tahap (`0,5×` hingga `2,0×`) secara proporsional tanpa merusak persentase progres berjalan. Pada kedua mode, laju narasi disesuaikan berlawanan dengan skala durasi agar suara tetap selesai sebelum jeda visual `2,5` detik; aset MP3 sumber tidak diubah.

## 6. Ketentuan Ilmiah pada Teks Antarmuka
- Gunakan keterangan yang menegaskan bahwa urutan 7 tahap merupakan model pembelajaran kausal, **bukan alat prediksi waktu letusan** dan bukan pola tunggal bagi semua gunung berapi.
- Bedakan secara konsisten istilah **magma**, **lava**, **gas vulkanik**, **abu vulkanik**, **bom/pecahan batuan padat**, dan **awan panas (aliran piroklastik)**.
- Hubungkan pemahaman proses erupsi dengan kepatuhan terhadap arahan resmi **PVMBG** dan **BNPB/BPBD** sebagaimana disajikan lebih lanjut pada halaman `/mitigation`.
