# 03 — Technical Architecture

## 1. Tujuan Dokumen
Dokumen ini merinci arsitektur perangkat lunak final yang terpasang pada **Volcano Explorer**, mencakup tumpukan teknologi produksi, struktur direktori aktual, desain mesin visualisasi 3D & simulasi geologi 7 tahap, arsitektur audio berbasis Web Audio API, serta mekanisme integrasi grup simulasi dengan pelacakan gambar MindAR.

## 2. Tumpukan Teknologi (Installed Production Stack)

| Lapisan | Teknologi & Versi | Peran dalam Sistem |
|---|---|---|
| UI Framework | React `^19.3.1` + React DOM `^19.3.1` | Pengelolaan komponen antarmuka, state halaman, dan kontrol interaktif |
| Bahasa Pemrograman | TypeScript `~7.0.2` | Pemeriksaan tipe statis ketat di seluruh modul UI, data, audio, dan Three.js |
| Navigasi SPA | React Router DOM `^7.18.7` | Pengaturan 4 route utama (`/`, `/explore`, `/ar`, `/mitigation`) dan fallback `404` |
| Build Tool & Dev Server | Vite `^8.4.0` (`@vitejs/plugin-react`) | Server pengembangan cepat dan pembundelan aset statis produksi |
| Mesin Grafika 3D | Three.js `0.160.0` | Rendering WebGL, `GLTFLoader`, `OrbitControls`, custom GLSL shaders, dan sistem partikel |
| Pelacakan WebAR | MindAR `1.2.5` (`mindar-image-three.prod.js`) | Pelacakan target gambar (*image tracking*) berbasis kamera browser dengan berkas `.mind` |
| Sistem Suara | Web Audio API (`AudioContext`, `GainNode`) | Dekode `.mp3`, pemutaran berulang (*loop*), transisi *crossfade* 1 detik, dan kontrol bisu |
| Pengujian Otomatis | Vitest `5.1.2` | Pengujian unit *state machine* 7 tahap, struktur scene 3D, kompilator target `.mind`, data eksplorasi, dan konten mitigasi |
| Lingkungan Hosting | Static Hosting berprotokol HTTPS | Konteks aman (*secure context*) yang diwajibkan browser untuk akses kamera `getUserMedia` |

## 3. Struktur Direktori Aktual Proyek

```text
volcano-explorer/
├── public/
│   ├── assets/
│   │   ├── markers/
│   │   │   ├── volcano-target.svg          # Desain kartu target pelacakan (cetak 14 cm)
│   │   │   └── volcano.mind                # Berkas hasil kompilasi target MindAR v2
│   │   └── models/
│   │       └── volcano-cutaway.glb   # Model 3D penampang stratovolkano tunggal
│   └── audio/
│       ├── 01_normal_wind.mp3              # SFX Tahap 1 — Angin lembut kondisi awal
│       ├── 02_subduction_rumble.mp3        # SFX Tahap 2 — Gemuruh lempeng subduksi
│       ├── 03_magma_flow.mp3               # SFX Tahap 3 — Aliran kenaikan magma
│       ├── 04_magma_bubbling.mp3           # SFX Tahap 4 — Gelembung akumulasi dapur magma
│       ├── 05_gas_hiss.mp3                 # SFX Tahap 5 — Desisan tekanan gas volatil
│       ├── 06_seismic_activity.mp3         # SFX Tahap 6 — Gempa vulkanik & retakan batuan
│       ├── 07_eruption_boom.mp3            # SFX Tahap 7 — Ledakan & gemuruh erupsi puncak
│       └── narration/                      # Narasi MP3 untuk Preview 3D Non-AR
├── src/
│   ├── components/
│   │   └── layout/
│   │       ├── SiteLayout.tsx              # Header navigasi global, wadah halaman & footer kredit
│   │       └── SiteLayout.css
│   ├── data/
│   │   ├── navigation.ts                   # Konfigurasi 4 menu navigasi utama
│   │   ├── exploreComponents.ts            # Koordinat 3D, offset kamera & materi 6 anatomi gunung
│   │   ├── mitigationContent.ts            # Data 4 status PVMBG, 3 fase, 6 tanda alam & 5 bahaya
│   ├── features/
│   │   ├── ar/
│   │   │   ├── ArExperience.tsx            # Halaman /ar (pengalih MindAR & Pratinjau 3D, UI 7 tahap)
│   │   │   ├── ArExperience.css
│   │   │   ├── previewCinematicCamera.ts   # Jalur kamera sinematik berbasis anchor untuk Preview 3D
│   │   │   ├── volcanoArScene.ts           # Orkestrator objek 3D, VFX 7 tahap & getSimulationRoot()
│   │   │   ├── volcanoShaders.ts           # Custom GLSL (onBeforeCompile magma, blowout, X-Ray, lava)
│   │   │   ├── volcanoRendering.ts         # Konfigurasi renderer dan warna bersama
│   │   │   ├── proceduralTextures.ts       # Generator tekstur radial/awan Canvas 2D & fallback DataTexture
│   │   │   ├── geologicalSimulation.ts     # State machine 7 tahap & interpolasi bobot visual
│   │   │   ├── VolcanoAudioManager.ts      # Pengelola Web Audio API crossfade & unlock seluler
│   │   │   ├── PreviewNarrationManager.ts  # Pengelola narasi Preview 3D
│   │   ├── explore/
│   │   │   ├── ExploreExperience.tsx       # Halaman /explore (viewer 3D, 6 pin 2D & floating callout)
│   │   │   ├── ExploreExperience.css
│   │   │   └── exploreFocus.ts             # Perhitungan proyeksi hotspot, fokus kamera & clamping kartu
│   │   └── mitigation/
│   │       ├── MitigationExperience.tsx    # Halaman /mitigation interaktif
│   │       └── MitigationExperience.css
│   ├── tests/
│   │   ├── data/
│   │   │   └── mitigationContent.test.ts
│   │   └── features/
│   │       ├── ar/
│   │       │   ├── arPlacement.test.ts
│   │       │   ├── narrationAssets.test.ts
│   │       │   ├── previewCinematicCamera.test.ts
│   │       │   ├── target-compiler.test.ts
│   │       │   └── volcanoArScene.test.ts
│   │       └── explore/
│   │           └── exploreData.test.ts
│   ├── pages/
│   │   ├── LandingPage.tsx                 # Halaman Beranda (/)
│   │   ├── LandingPage.css
│   │   ├── HeroVolcanoLandscapeCanvas.tsx  # Kanvas lanskap vulkanik geometris pada hero beranda
│   │   └── NotFoundPage.tsx                # Halaman penanganan route tidak dikenal
│   ├── styles/
│   │   └── global.css                      # Variabel token warna, tipografi & aturan aksesibilitas
│   ├── types/
│   │   └── mind-ar.d.ts                    # Deklarasi tipe TypeScript untuk MindARThree
│   ├── App.tsx                             # Definisi pohon route React Router
│   └── main.tsx                            # Titik masuk aplikasi React
├── assets-documentation/                   # Registrasi aset aktif, lisensi, arsip audio & pranala sumber
└── docs/                                   # Dokumentasi arsitektur, spesifikasi & standar rekayasa
```

## 4. Diagram Arsitektur Sistem

```mermaid
flowchart TD
    U["Peramban Pengguna (Desktop / Smartphone HTTPS)"] --> R["React Router SPA (App.tsx)"]
    R --> P1["/ — LandingPage & HeroVolcanoLandscapeCanvas"]
    R --> P2["/explore — ExploreExperience"]
    R --> P3["/ar — ArExperience"]
    R --> P4["/mitigation — MitigationExperience"]

    P2 --> VS["VolcanoArScene (setExplorationMode: true)"]
    P2 --> EF["exploreFocus (3D-to-2D Projection & Callout Clamping)"]

    P3 --> GC["GeologicalSimulationController (7 Tahap)"]
    P3 --> AM["VolcanoAudioManager (Web Audio API Crossfade)"]
    P3 --> VS2["VolcanoArScene (getSimulationRoot)"]

    VS2 --> PR["Mode Pratinjau 3D: previewScene + OrbitControls"]
    VS2 --> AR["Mode Kamera WebAR: MindARThree + anchor.group (volcano.mind)"]
    VS2 --> SH["volcanoShaders + proceduralTextures (GLSL & Partikel)"]
```

## 5. Keputusan Arsitektur Inti

### 5.1 Pemakaian Bersama Model 3D Tunggal (`Single Model Source`)
Aplikasi memuat satu berkas model penampang stratovolkano (`public/assets/models/volcano-cutaway.glb`) baik untuk `/explore` maupun `/ar`. Koordinat geometri dinormalisasi melalui `normalizeVolcanoModel()` dan `getVolcanoPlacement()` sehingga pusat horizontal model sejajar titik asal `(0, 0, 0)` dan alas bawahnya menapak tepat pada bidang `Y = 0` dengan proporsi lebar `0.66` terhadap lebar kartu target.

### 5.2 Mekanisme `VolcanoArScene.getSimulationRoot()`
Seluruh elemen visual 3D—meliputi mesh `.glb` yang telah diinjeksi custom shader, penampang X-Ray volume mantel dan lempeng subduksi, zona pelelehan, sulur suplai magma, kubah pendidihan, partikel uap/gas/abu, bom vulkanik, pecahan batu kaldera, aliran lava lereng, serta `PointLight` dinamis—dikelompokkan ke dalam satu hierarki `THREE.Group` terpadu yang dikembalikan oleh `VolcanoArScene.getSimulationRoot()`.
- **Pada Mode Pratinjau 3D (`/ar` Non-AR):** Grup dari `getSimulationRoot()` dilampirkan ke `previewScene` dengan kamera `PerspectiveCamera` dan `OrbitControls`.
- Kamera Preview 3D mengikuti progres tahap simulasi dengan komposisi bertarget pada anchor aktual dari `exploreComponents.ts`. Shot subduksi tahap 2 berakhir pada front view yang sama dengan awal tahap 3 agar transisi batas tahap tidak bergeser lateral. Tahap 3–6 mempertahankan pandangan depan pada sumbu tengah model dan hanya melacak anchor secara vertikal; tidak ada orbit samping. Gerakan menggunakan delta time, berhenti saat simulasi dijeda, dan dapat ditahan pada viewport melalui pointer capture; OrbitControls tetap aktif. Reset kembali ke komposisi wide awal.
- Jalur sinematik hanya dipasang pada Preview 3D. Mode MindAR mempertahankan kamera tracking dan transformasi anchor yang sudah ada.
- **Pada Mode Kamera WebAR (`/ar` MindAR):** `ArExperience.tsx` memasang grup yang sama ke `anchor.group` hasil `runtime.addAnchor(0)` sehingga animasi 7 tahap mengikuti matriks transformasi pelacakan kartu `volcano.mind` tanpa duplikasi scene maupun pemuatan ulang berkas `.glb`. Validasi kamera dan tracking pada perangkat fisik tetap menjadi pekerjaan tersendiri.
- **Pada Halaman Eksplorasi (`/explore`):** `VolcanoArScene` memuat GLB `volcano-cutaway.glb` yang sama dengan Preview Non-AR, memakai bobot visual tahap `NORMAL`, serta berbagi pencahayaan, koreksi warna, dan eksposur renderer. Tekstur tampak konsisten dengan kondisi awal simulasi tanpa guncangan atau partikel letusan.

### 5.3 Arsitektur Custom GLSL Shader & Optimasi Perangkat Seluler
- **Injeksi Material (`onBeforeCompile`):** Mengubah `MeshStandardMaterial` bawaan model `.glb` secara langsung di GPU tanpa menumpuk geometri bola/tabung tambahan di atas tekstur penampang. Shader memetakan piksel magma secara kromatik dan mengendalikan kenaikan magma (`uMagmaLevel`), intensitas radiasi termal (`uHeat`), pergolakan konvektif FBM (`uChurn`), serta deformasi runtuhan kaldera puncak pada Tahap 7 (`uBlowout`).
- **Proyeksi Partikel & Cahaya Invarian Skala:** Vertex shader partikel menghitung faktor skala dunia dari `modelViewMatrix` dan `projectionMatrix`, sedangkan `PointLight` menyesuaikan jarak jangkauan terhadap matriks transformasi grup sehingga ukuran partikel dan pantulan cahaya tampak konsisten baik pada ruang koordinat Pratinjau 3D maupun ruang piksel marker MindAR.
- **Tanpa Alokasi Memori Per Frame:** Seluruh atribut `Float32Array` untuk `THREE.Points` dan matriks `InstancedMesh` dialokasikan satu kali saat konstruksi `VolcanoArScene` (`DynamicDrawUsage`), menghindari lonjakan *garbage collection* pada browser seluler. Tidak digunakan `EffectComposer` atau *post-processing bloom* yang membebani *fill-rate* GPU ponsel.

### 5.4 Arsitektur Audio (`VolcanoAudioManager` & `PreviewNarrationManager`)
- `VolcanoAudioManager` menggunakan `AudioContext` (beserta kompatibilitas `webkitAudioContext`) dengan satu `masterGain` untuk mute efek suara dan `GainNode` per suara aktif untuk transisi *linear ramp crossfade* selama `1.0` detik antar tahap serta `0.15` detik saat jeda. Posisi loop efek suara disimpan saat jeda dan dilanjutkan saat simulasi diteruskan.
- `unlock()` dipanggil melalui aksi **Mulai Simulasi** atau **Lanjutkan** untuk membuka pembatasan pemutaran otomatis browser; pemindaian marker dan pemuatan metadata aset tidak memulai audio.
- Berkas efek suara diunduh dan didekode secara asinkron dengan penyimpanan *cache* `Map<GeologicalStageId, AudioBuffer>`. Kegagalan jaringan atau dekode tidak menghentikan loop rendering WebGL dan dilaporkan pada antarmuka.
- `PreviewNarrationManager` memakai satu elemen HTML audio bersama untuk Pratinjau 3D Non-AR dan Kamera WebAR. Tujuh tahap dipetakan ke `public/audio/narration/narration-stage-01.mp3` s/d `narration-stage-07.mp3`; metadata durasi disiapkan sebelum simulasi AR dapat dimulai. Narasi hanya diputar setelah aksi pengguna dan dapat dijeda/dilanjutkan dari posisinya.
- Pada kedua mode, pergantian tahap mengubah narasi dan efek suara sesuai pemetaan bersama. Replay hanya mengulang narasi tahap aktif; kontrol mute narasi terpisah dari mute efek suara.
- Saat narasi terdengar dan tidak di-mute, `VolcanoAudioManager` merendahkan efek suara ke `20%`; perubahan gain diramp bertahap selama `0.35` detik dan dipulihkan setelah narasi berhenti. Durasi tahap memakai metadata narasi dan jeda visual tetap `2.5` detik; skala durasi menyesuaikan laju narasi agar tetap sinkron.

### 5.5 Manajemen Siklus Hidup & Pembersihan Memori
Saat pengguna berpindah halaman atau berganti mode antara Kamera WebAR dan Pratinjau 3D:
- Loop animasi renderer dihentikan (`renderer.setAnimationLoop(null)`), seluruh *track* `MediaStream` kamera dimatikan (`track.stop()`), dan elemen `<video>` serta `<canvas>` MindAR dilepas dari DOM.
- Metode `arScene.dispose()` membebaskan seluruh `BufferGeometry`, `Material`, dan tekstur prosedural Canvas 2D, sementara `audioManager.dispose()` menghentikan sumber suara aktif dan menutup `AudioContext`.
