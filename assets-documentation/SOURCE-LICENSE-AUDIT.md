# Audit Sumber Aset dan Lisensi

**Proyek:** Volcano Explorer
**Tanggal audit:** 23 Desember 2026
**Cakupan:** Aset yang tercatat aktif untuk route `/`, `/explore`, `/ar`, dan `/mitigation`, termasuk sumber, status lisensi, modifikasi, dan penggunaan.

Audit ini memeriksa berkas aset, metadata GLB, kode pembentuk/pemakai aset, dokumentasi sumber, dan halaman Wikimedia Commons yang tertaut. Status lisensi di bawah ini bukan pendapat hukum. "Halaman sumber menyatakan" berarti klaim lisensi tercantum pada halaman sumber; "belum terverifikasi" berarti bukti yang dibutuhkan belum ditemukan di proyek.

## 1. Model 3D dan target AR

| ID dan aset | Judul asal | Kreator dan platform | URL sumber | Tanggal | Lisensi dan atribusi | Penggunaan dan pengolahan | Status verifikasi |
|---|---|---|---|---|---|---|---|
| A01 — [`volcano-cutaway.glb`](../public/assets/models/volcano-cutaway.glb) | Judul asal tidak dicatat | Sumber dan pembuat tidak terverifikasi | URL sumber tidak tersedia. | Tanggal pembuatan/unduh tidak terverifikasi. | Hak penggunaan dan atribusi belum terverifikasi. | Digunakan di `/explore` dan `/ar`. GLB menyatakan glTF 2.0 dan generator `pygltflib@v1.16.5`; berisi satu mesh/primitive, 163.403 vertex, 858.816 indeks (286.272 segitiga), satu material, dan tiga tekstur tertanam 2048×2048 tanpa animation clip. Transformasi dan shader runtime diterapkan oleh aplikasi. | Metadata XMP berisi label provenance yang tidak dipertahankan setelah pembersihan. File hanya mencatat generator glTF; informasi itu tidak membuktikan pembuat geometri maupun hak penggunaannya. |
| A01-T1 — tekstur warna dasar | Tidak memiliki judul/nama file terpisah di GLB | Tertanam pada A01; sumber terpisah tidak diketahui | Tidak ada URL tekstur terpisah; lihat [model A01](../public/assets/models/volcano-cutaway.glb). | Tidak diketahui. | Mengikuti status A01; **belum terverifikasi**. | Gambar JPEG 2048×2048 yang dirujuk sebagai `baseColorTexture`; digunakan bersama model di `/explore` dan `/ar`. Metadata provenance yang tertanam dibersihkan; piksel gambar dipertahankan. | Tertanam dan teridentifikasi dari metadata GLB; sumber terpisah tidak ditemukan. |
| A01-T2 — tekstur metallic-roughness | Tidak memiliki judul/nama file terpisah di GLB | Tertanam pada A01; sumber terpisah tidak diketahui | Tidak ada URL terpisah; lihat [model A01](../public/assets/models/volcano-cutaway.glb). | Tidak diketahui. | Mengikuti status A01; **belum terverifikasi**. | Gambar PNG 2048×2048 yang dirujuk sebagai `metallicRoughnessTexture`; digunakan bersama model di `/explore` dan `/ar`. Metadata provenance yang tertanam dibersihkan; piksel gambar dipertahankan. | Tertanam dan teridentifikasi dari metadata GLB; sumber terpisah tidak ditemukan. |
| A01-T3 — normal map | Tidak memiliki judul/nama file terpisah di GLB | Tertanam pada A01; sumber terpisah tidak diketahui | Tidak ada URL terpisah; lihat [model A01](../public/assets/models/volcano-cutaway.glb). | Tidak diketahui. | Mengikuti status A01; **belum terverifikasi**. | Gambar PNG 2048×2048 yang dirujuk sebagai `normalTexture`; digunakan bersama model di `/explore` dan `/ar`. Metadata provenance yang tertanam dibersihkan; piksel gambar dipertahankan. | Tertanam dan teridentifikasi dari metadata GLB; sumber terpisah tidak ditemukan. |
| A02 — [`volcano-target.svg`](../public/assets/markers/volcano-target.svg) | Kartu target AR “FIELD JOURNAL / Volcano Explorer” | Sumber dan pembuat belum terverifikasi | Tidak ada URL eksternal. File sumber ada di repository. | Tanggal pembuatan tidak tercatat. | Pemilik dan lisensi belum dikonfirmasi. | Target gambar untuk `/ar`; SVG 1200×1600 dengan ilustrasi gunung, garis kontur, dan petunjuk tracking. | File tersedia; kepemilikan dan lisensi **belum terverifikasi**. |
| A03 — [`volcano.mind`](../public/assets/markers/volcano.mind) | Target biner hasil kompilasi MindAR | Turunan A02 menggunakan MindAR 1.2.5 | [Panduan compiler MindAR](https://hiukim.github.io/mind-ar-js-doc/tools/compile/); file hasil ada di repository. | Tanggal kompilasi tidak tercatat. | Mengikuti hak pakai A02; belum terverifikasi. Lisensi pustaka MindAR tidak menetapkan lisensi desain target. | Dipakai untuk pelacakan gambar di `/ar`; ukuran file 471.755 byte. | Dokumentasi menyatakan dikompilasi dari A02. Test mengompilasi SVG ke payload sementara dan mencoba decode; tidak membuktikan tracking kamera fisik atau kesesuaian biner `.mind` di repository. |

### Catatan proses model

Metadata XMP pada tekstur yang memuat label provenance dibersihkan tanpa mengubah piksel tekstur atau geometri model. Metadata glTF masih menyebut generator `pygltflib@v1.16.5`; informasi ini tidak menunjukkan identitas pembuat geometri atau pemegang hak. Normalisasi orientasi/skala dan shader diterapkan saat runtime. Tidak ditemukan bukti proses pemodelan, sumber asli, atau lisensi aset.

## 2. Audio

Dokumentasi proyek mencatat batch pengadaan/konversi audio pada 15 Desember 2026. **Tanggal unduh masing-masing file tidak dicatat.** File SFX runtime dilaporkan sebagai MP3 mono 44,1 kHz/96 kbps; salinan arsip dengan hash SHA-256 yang sama telah dihapus sebagai duplikat, dan file runtime ada di [`public/audio/`](../public/audio/). Tanggal di tabel adalah tanggal rekaman/karya yang dicatat di halaman sumber, bukan tanggal pengunduhan proyek.

| ID dan file runtime | Judul sumber dan kreator | Platform dan URL sumber asli | Tanggal sumber / tanggal diperoleh proyek | Lisensi dan kewajiban atribusi | Penggunaan dan status verifikasi |
|---|---|---|---|---|---|
| A04 — [`01_normal_wind.mp3`](../public/audio/01_normal_wind.mp3) | *Gentle breeze and birds singing*; deskripsi Commons: “Gentle breeze with a Blackcap and a Chaffinch singing”; **ezwa** | Wikimedia Commons: [halaman sumber](https://commons.wikimedia.org/wiki/File:Gentle_breeze_and_birds_singing.ogg) · [file asal OGG](https://upload.wikimedia.org/wikipedia/commons/0/0e/Gentle_breeze_and_birds_singing.ogg). Commons mencatat sumber PDSounds record 129. | 18 April 2007; unduh proyek individual tidak diketahui (batch tercatat 15 Desember 2026). | Halaman Commons menyatakan **Public Domain**, dirilis oleh ezwa; atribusi tidak diwajibkan menurut deklarasi tersebut. Kredit tetap dicantumkan proyek. | `/ar`, Tahap 1 — kondisi normal. Klaim PD tercantum pada halaman sumber yang diperiksa. |
| A05 — [`02_subduction_rumble.mp3`](../public/audio/02_subduction_rumble.mp3) | *Earthquake*; **igel457** | Wikimedia Commons: [halaman sumber](https://commons.wikimedia.org/wiki/File:Earthquake.ogg) · [file asal OGG](https://upload.wikimedia.org/wikipedia/commons/5/57/Earthquake.ogg). Commons mencatat PDSounds record 427 dan suara sintetis yang dibuat dengan mengubah pitch noise. | 13 Januari 2008; unduh proyek individual tidak diketahui (batch tercatat 15 Desember 2026). | Halaman Commons menyatakan **Public Domain**, dirilis oleh igel457; atribusi tidak diwajibkan. | `/ar`, Tahap 2 — pembentukan magma. Klaim PD tercantum pada halaman sumber yang diperiksa. |
| A06 — [`03_magma_flow.mp3`](../public/audio/03_magma_flow.mp3) | *Flowing-water-100019*; **Fg2** | Wikimedia Commons: [halaman sumber](https://commons.wikimedia.org/wiki/File:Flowing-water-100019.ogg) · [file asal OGG](https://upload.wikimedia.org/wikipedia/commons/2/26/Flowing-water-100019.ogg). Sumber dinyatakan sebagai karya sendiri. | Agustus 2008; unduh proyek individual tidak diketahui (batch tercatat 15 Desember 2026). | Halaman Commons menyatakan Fg2 melepas karya ke **Public Domain**; atribusi tidak diwajibkan. | `/ar`, Tahap 3 — pergerakan magma. Klaim PD tercantum pada halaman sumber yang diperiksa. |
| A07 — [`04_magma_bubbling.mp3`](../public/audio/04_magma_bubbling.mp3) | *Water bubbles chortling*; **stephan** | Wikimedia Commons: [halaman sumber](https://commons.wikimedia.org/wiki/File:Water_bubbles_chortling.ogg) · [file asal OGG](https://upload.wikimedia.org/wikipedia/commons/4/4b/Water_bubbles_chortling.ogg). Commons mencatat PDSounds record 397; deskripsi menyebut suara gelembung dari botol bayi di bak cuci berisi air hangat. | 7 Desember 2007; unduh proyek individual tidak diketahui (batch tercatat 15 Desember 2026). | Halaman Commons menyatakan **Public Domain**, dirilis oleh stephan; atribusi tidak diwajibkan. | `/ar`, Tahap 4 — akumulasi magma. Klaim PD tercantum pada halaman sumber yang diperiksa. |
| A08 — [`05_gas_hiss.mp3`](../public/audio/05_gas_hiss.mp3) | *Water vaporizing on hot stones*; **natalie** | Wikimedia Commons: [halaman sumber](https://commons.wikimedia.org/wiki/File:Water_vaporizing_on_hot_stones.ogg) · [file asal OGG](https://upload.wikimedia.org/wikipedia/commons/b/b8/Water_vaporizing_on_hot_stones.ogg). Commons mencatat PDSounds record 217; deskripsi menyebut air dituangkan pada pemanas sauna. | 29 April 2007; unduh proyek individual tidak diketahui (batch tercatat 15 Desember 2026). | Halaman Commons menyatakan **Public Domain**, dirilis oleh natalie; atribusi tidak diwajibkan. | `/ar`, Tahap 5 — peningkatan tekanan. Klaim PD tercantum pada halaman sumber yang diperiksa. |
| A09 — [`06_seismic_activity.mp3`](../public/audio/06_seismic_activity.mp3) | *Crackling sound produced by US earthquake records (1930–1987)*; **Cosmia Nebula** | Wikimedia Commons: [halaman sumber](https://commons.wikimedia.org/wiki/File:Crackling_sound_produced_by_US_earthquake_records_%281930_--_1987%29.wav) · [file asal WAV](https://upload.wikimedia.org/wikipedia/commons/b/b9/Crackling_sound_produced_by_US_earthquake_records_%281930_--_1987%29.wav). Sumber dinyatakan sebagai karya sendiri. | 18 Juli 2023; unduh proyek individual tidak diketahui (batch tercatat 15 Desember 2026). | **CC BY-SA 4.0**, dinyatakan pada halaman sumber. Wajib mencantumkan kreator, judul, sumber, tautan lisensi, dan perubahan; adaptasi yang dibagikan harus menggunakan lisensi sama atau kompatibel. Register mencatat pemotongan 12 detik dan konversi MP3 mono 96 kbps. [Lisensi](https://creativecommons.org/licenses/by-sa/4.0/). | `/ar`, Tahap 6 — aktivitas vulkanik. Footer proyek mencantumkan Cosmia Nebula dan CC BY-SA 4.0. Klaim lisensi diperiksa pada halaman sumber. |
| A10 — [`07_eruption_boom.mp3`](../public/audio/07_eruption_boom.mp3) | *Explosion-LS100155*; **Fg2** | Wikimedia Commons: [halaman sumber](https://commons.wikimedia.org/wiki/File:Explosion-LS100155.ogg) · [file asal OGG](https://upload.wikimedia.org/wikipedia/commons/b/b9/Explosion-LS100155.ogg). Deskripsi sumber menyebut rekaman ledakan tunggal di Nikko, Toshogu Spring Festival. | 18 Mei 2009; unduh proyek individual tidak diketahui (batch tercatat 15 Desember 2026). | Halaman Commons menyatakan **Public Domain**, dirilis oleh Fg2; atribusi tidak diwajibkan. | `/ar`, Tahap 7 — erupsi. Klaim PD tercantum pada halaman sumber yang diperiksa. |

## 3. Shader, VFX, dan tekstur prosedural

Source code untuk aset berikut berada di repository. Log mengaitkan perubahan shader dan VFX dengan sesi 15 Desember 2026, tetapi kepengarangan dan tanggal pembuatan per efek tidak tercatat. Tidak ditemukan URL sumber media eksternal.

| ID dan aset | Kreator, sumber, tanggal | Lisensi dan status verifikasi | Penggunaan |
|---|---|---|---|
| A11 — Magma shader dan subduction/X-Ray | Kode proyek; kreator individu tidak dicatat. [volcanoShaders.ts](../src/features/ar/volcanoShaders.ts) dan [volcanoArScene.ts](../src/features/ar/volcanoArScene.ts). Log mencatat overhaul 15 Desember. | Project-local; lisensi publik repository **pending**. | `/ar` dan `/explore`; injeksi GLSL pada material GLB untuk efek termal/magma dan visualisasi zona subduksi. |
| A12 — Kubah lava mendidih dan uap panas | Kode proyek; tanggal per efek tidak dicatat, termasuk dalam log VFX 15 Desember. [volcanoArScene.ts](../src/features/ar/volcanoArScene.ts) dan [proceduralTextures.ts](../src/features/ar/proceduralTextures.ts). | Project-local; lisensi **pending**. | `/ar`; gelembung dan uap divisualisasikan dengan geometri/tekstur runtime. |
| A13 — Initial Eruption Blast | Kode proyek; log VFX 15 Desember mencatat efek ledakan awal. [volcanoArScene.ts](../src/features/ar/volcanoArScene.ts). | Project-local; lisensi **pending**. | `/ar`; efek ledakan awal pada tahap erupsi. |
| A14 — Volcanic Bombs | Kode proyek menggunakan `InstancedMesh`; log 15 Desember mencatat 24 bom. [volcanoArScene.ts](../src/features/ar/volcanoArScene.ts). | Project-local; lisensi **pending**. | `/ar`; lontaran bom vulkanik saat erupsi. |
| A15 — Progressive Lava Flow | Kode proyek/GLSL; tanggal spesifik tidak dicatat. [volcanoShaders.ts](../src/features/ar/volcanoShaders.ts) dan [volcanoArScene.ts](../src/features/ar/volcanoArScene.ts). | Project-local; lisensi **pending**. | `/ar`; aliran lava menuruni lereng secara progresif. |
| A16 — Pyroclastic Surge | Kode proyek dan tekstur prosedural; log 15 Desember menyebut 72 partikel. [volcanoArScene.ts](../src/features/ar/volcanoArScene.ts) dan [proceduralTextures.ts](../src/features/ar/proceduralTextures.ts). | Project-local; lisensi **pending**. | `/ar`; efek surge di sekitar lereng saat simulasi erupsi. |
| A17 — Crater Blowout Shader | Kode GLSL proyek; log 15 Desember mencatat deformasi kawah. [volcanoShaders.ts](../src/features/ar/volcanoShaders.ts) dan [volcanoArScene.ts](../src/features/ar/volcanoArScene.ts). | Project-local; lisensi **pending**. | `/ar`; deformasi kawah pada tahap 7. |
| A18 — Volcanic Rock Debris | Kode proyek dengan `InstancedMesh`; log 15 Desember mencatat 36 pecahan batu. [volcanoArScene.ts](../src/features/ar/volcanoArScene.ts). | Project-local; lisensi **pending**. | `/ar`; pecahan batu terlontar pada tahap erupsi. |

### Tekstur prosedural yang dihasilkan saat runtime

[`proceduralTextures.ts`](../src/features/ar/proceduralTextures.ts) membuat glow radial, awan lembut, cincin seismik, bara, gelembung, dan gas menggunakan Canvas 2D saat runtime; tersedia fallback `DataTexture` jika canvas tidak tersedia. Tidak ada gambar sumber eksternal atau kreator eksternal yang dicatat. Hak atas implementasi kode masih belum dikonfirmasi.

## 4. UI, identitas, dan materi edukasi

Lokasi implementasi aset berikut tercatat di repository. Kreator perorangan dan lisensi publik belum ditetapkan. Tanggal adalah fase/log pengembangan jika tercatat; tanggal pembuatan setiap aset secara terpisah umumnya belum diketahui.

### Referensi ilmiah A23 — Eksplorasi anatomi `/explore`

Enam titik hotspot di [ExploreExperience.tsx](../src/features/explore/ExploreExperience.tsx)
memakai koordinat pada data A23 untuk mengaitkan bagian model GLB dengan
penjelasan. Sumber berikut mendukung isi pembelajaran dan bukan sumber
provenance atau lisensi model:

| Struktur | Rujukan yang ditampilkan |
|---|---|
| Kawah | NPS — *Volcanic Craters* |
| Pipa Kepundan | NPS — *Anatomy of a Volcano* |
| Retakan Samping (dike dan sill) | USGS — *Dike*; USGS — *Principal Types of Volcanoes*; Geology.com — *Igneous Rocks and Volcanic Landforms* (artikel oleh Terri Cook, M.S.) |
| Lapisan Stratovolkano | USGS — *Principal Types of Volcanoes*; USGS — *Volcanoes!: Lesson 1* |
| Dapur Magma | USGS — *Magma Chamber*; NPS — *Anatomy of a Volcano* |
| Zona Subduksi & Mantel | USGS — *Dynamic Planet*; NPS — *Subduction Zones* |

Tautan dan pemeriksaan dukungan isi dicatat dalam
[source-links.md](./references/source-links.md). Deskripsi dapur magma
dibatasi pada penyimpanan magma dan pergerakannya menuju permukaan/erupsi;
pernyataan tentang sebagian batuan yang meleleh tidak ditampilkan karena
belum didukung oleh rujukan yang dipilih.

| ID dan aset | Judul, kreator, sumber, tanggal | Lisensi dan status verifikasi | Penggunaan |
|---|---|---|---|
| A19 — Hero landscape canvas | Implementasi Three.js di [HeroVolcanoLandscapeCanvas.tsx](../src/pages/HeroVolcanoLandscapeCanvas.tsx); kreator individu dan URL eksternal tidak tercatat. Pengembangan hero dicatat pada 11–13 Desember. | Project-local; hak dan lisensi **pending**. | `/`; lanskap gunung, kontur, abu, dan animasi canvas. |
| A20 — Hotspot 3D-to-2D | Implementasi HTML/CSS di [ExploreExperience.tsx](../src/features/explore/ExploreExperience.tsx) dan data [exploreComponents.ts](../src/data/exploreComponents.ts); kreator tidak tercatat. | Project-local; hak dan lisensi **pending**. | `/explore`; enam hotspot untuk komponen model. |
| A21 — Floating callout dan leader line | Implementasi HTML/CSS/SVG di [ExploreExperience.tsx](../src/features/explore/ExploreExperience.tsx) dan [ExploreExperience.css](../src/features/explore/ExploreExperience.css); sumber eksternal tidak tercatat. | Project-local; hak dan lisensi **pending**. | `/explore`; kartu penjelasan dan garis penunjuk komponen. |
| A22 — Brand mark Volcano Explorer | Inline SVG pada [SiteLayout.tsx](../src/components/layout/SiteLayout.tsx); kreator individu dan tanggal khusus tidak diketahui. | Project-local; hak dan lisensi **pending**. | Identitas/header aplikasi secara global. |
| A23 — Data enam komponen anatomi | Data pada [exploreComponents.ts](../src/data/exploreComponents.ts); kreator tidak tercatat. Tiap struktur memiliki rujukan ilmiah tersendiri. | Hak data **pending**. Tautan rujukan konten dicatat terpisah dari provenance aset 3D. | `/explore`: enam hotspot A01 terhubung ke callout dan panel detail. |
| A24 — Data simulasi tujuh tahap | Data pada [geologicalSimulation.ts](../src/features/ar/geologicalSimulation.ts); kreator individu dan tanggal teks per tahap tidak tersedia. | Hak dan lisensi **pending**. Simulasi dinyatakan sebagai ilustrasi, bukan prediksi erupsi. | `/ar`: teks naratif, label, kontrol, dan deskripsi visual tujuh tahap. |
| A25 — Data mitigasi | Data pada [mitigationContent.ts](../src/data/mitigationContent.ts), dengan rujukan [MAGMA Indonesia/PVMBG](https://magma.esdm.go.id) dan [BNPB](https://bnpb.go.id). Kreator tidak tercatat. | Hak dan lisensi **pending**; publikasi spesifik untuk setiap pernyataan belum ditemukan. | `/mitigation`: empat tingkat status, tiga fase keselamatan, enam tanda dini, dan lima bahaya. |
| A26 — Ikon SVG mitigasi | SVG inline pada [MitigationExperience.tsx](../src/features/mitigation/MitigationExperience.tsx); sumber eksternal tidak tercatat. | Hak dan lisensi **pending**. | `/mitigation`; ikon tanda dini dan bahaya. |
| A27 — Teks kredit footer dan rujukan | Teks pada [SiteLayout.tsx](../src/components/layout/SiteLayout.tsx); kreator tidak tercatat. Atribusi audio ditambahkan pada log 15 Desember. | Hak dan lisensi **pending**. Atribusi A09 wajib tetap sesuai CC BY-SA 4.0. | Footer seluruh halaman. |

## 5. Pustaka terkait dan kesimpulan provenance

- Dokumentasi proyek mencatat [Three.js](https://github.com/mrdoob/three.js/blob/dev/LICENSE) dan [MindAR](https://github.com/hiukim/mind-ar-js/blob/master/LICENSE) berlisensi MIT. Keduanya adalah pustaka perangkat lunak, bukan lisensi otomatis untuk model/marker yang digunakan aplikasi.
- Aset eksternal yang tercatat mencakup model GLB dan audio Wikimedia Commons. Sumber, pembuat, dan lisensi model belum terverifikasi.
- Source code dan data pada repository mencakup marker SVG, shader/VFX, tekstur prosedural, UI, ikon, dan materi edukasi. Kepengarangan dan lisensi publik belum ditetapkan; tidak ditemukan file `LICENSE` root.
- Aset turunan/modifikasi mencakup target `.mind` yang dicatat dikompilasi dari SVG, tekstur yang tertanam pada GLB, shader/transformasi runtime pada model, serta audio A09 yang dipotong dan dikonversi.
- Tidak ditemukan berkas proyek pemodelan, bukti provenance model, tanggal unduh per audio, atau sitasi sumber khusus untuk setiap butir materi edukasi.

Dokumen sumber terkait: [ASSET-REGISTER.md](./ASSET-REGISTER.md), [LICENSE-SUMMARY.md](./LICENSE-SUMMARY.md), [source-links.md](./references/source-links.md), dan [log perkembangan](../docs/10-DEVELOPMENT-LOG.md).
