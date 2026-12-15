# Asset Register

Audit source code dan file aktif dilakukan pada **15 Desember 2026**.
Registry ini hanya mencatat aset yang benar-benar dipakai oleh route aktif
`/`, `/explore`, `/ar`, dan `/mitigation`.

## Ringkasan aktif

**Total aset aktif: 27 entri.** Tidak ada model lama `/simulation`,
foto percobaan, SVG hero lama, atau source-copy dokumentasi yang dipakai
oleh aplikasi.

## 1. Model 3D & AR Target

| ID | Nama aset | Path / komponen | Halaman penggunaan | Sumber / pembuat | Status lisensi |
|---|---|---|---|---|---|
| A01 | Penampang gunung berapi utama | `public/assets/models/volcano-meshy-cutaway.glb` | `/ar`, `/explore` | Meshy AI — Heart of the Volcano (2026-12-14) | UNVERIFIED — bukti paket akun Meshy belum tersedia; gunakan terbatas untuk demonstrasi akademik |
| A02 | Kartu target SVG | `public/assets/markers/volcano-target.svg` | `/ar` | Aset internal project-local | UNVERIFIED — kepemilikan/pemilik source belum dikonfirmasi |
| A03 | Target MindAR `.mind` | `public/assets/markers/volcano.mind` | `/ar` | Hasil kompilasi A02 dengan MindAR 1.2.5 | UNVERIFIED — mengikuti status A02 |

## 2. Audio SFX — 7 Tahap

| ID | Nama aset | Path / komponen | Tahap penggunaan | Sumber / pembuat | Status lisensi |
|---|---|---|---|---|---|
| A04 | Angin lembut | `public/audio/01_normal_wind.mp3` | Tahap 1 — Normal | Gentle breeze and birds singing — ezwa / Wikimedia Commons | Public Domain |
| A05 | Gemuruh subduksi | `public/audio/02_subduction_rumble.mp3` | Tahap 2 — Pembentukan magma | Earthquake — igel457 / Wikimedia Commons | Public Domain |
| A06 | Aliran magma | `public/audio/03_magma_flow.mp3` | Tahap 3 — Pergerakan magma | Flowing-water-100019 — Fg2 / Wikimedia Commons | Public Domain |
| A07 | Gelembung magma | `public/audio/04_magma_bubbling.mp3` | Tahap 4 — Akumulasi magma | Water bubbles chortling — stephan / Wikimedia Commons | Public Domain |
| A08 | Desisan gas | `public/audio/05_gas_hiss.mp3` | Tahap 5 — Peningkatan tekanan | Water vaporizing on hot stones — natalie / Wikimedia Commons | Public Domain |
| A09 | Aktivitas seismik | `public/audio/06_seismic_activity.mp3` | Tahap 6 — Aktivitas vulkanik | Crackling sound produced by US earthquake records — Cosmia Nebula | CC BY-SA 4.0 |
| A10 | Ledakan erupsi | `public/audio/07_eruption_boom.mp3` | Tahap 7 — Erupsi | Explosion-LS100155 — Fg2 / Wikimedia Commons | Public Domain |

Semua audio runtime adalah MP3 mono 44.1 kHz/96 kbps. Salinan arsip
tersimpan di `assets-documentation/audio/`.

## 3. Procedural Shaders & VFX Three.js

| ID | Nama aset | Path / komponen | Halaman penggunaan | Sumber / pembuat | Status lisensi |
|---|---|---|---|---|---|
| A11 | Magma shader & subduksi | `src/features/ar/volcanoShaders.ts`, `volcanoArScene.ts` | `/ar`, `/explore` | Original project code / Three.js GLSL | PROJECT-LOCAL — repository license pending |
| A12 | Kubah lava & uap panas | `volcanoArScene.ts`, `proceduralTextures.ts` | `/ar` | Original project code / Three.js | PROJECT-LOCAL — repository license pending |
| A13 | Initial Eruption Blast | `volcanoArScene.ts` | `/ar` | Original project code / Three.js | PROJECT-LOCAL — repository license pending |
| A14 | Volcanic Bombs | `volcanoArScene.ts` | `/ar` | Original project code / InstancedMesh | PROJECT-LOCAL — repository license pending |
| A15 | Progressive Lava Flow | `volcanoShaders.ts`, `volcanoArScene.ts` | `/ar` | Original project code / ShaderMaterial | PROJECT-LOCAL — repository license pending |
| A16 | Pyroclastic Surge | `volcanoArScene.ts`, `proceduralTextures.ts` | `/ar` | Original project code / THREE.Points | PROJECT-LOCAL — repository license pending |
| A17 | Crater Blowout Shader | `volcanoShaders.ts`, `volcanoArScene.ts` | `/ar` | Original project code / GLSL | PROJECT-LOCAL — repository license pending |
| A18 | Volcanic Rock Debris | `volcanoArScene.ts` | `/ar` | Original project code / InstancedMesh | PROJECT-LOCAL — repository license pending |

## 4. UI, Hero & Ilustrasi Vektor

| ID | Nama aset | Path / komponen | Halaman penggunaan | Sumber / pembuat | Status lisensi |
|---|---|---|---|---|---|
| A19 | Hero landscape canvas | `src/pages/HeroVolcanoLandscapeCanvas.tsx` | `/` | Original project code / Three.js | PROJECT-LOCAL — repository license pending |
| A20 | Hotspot 3D-to-2D | `src/features/explore/ExploreExperience.tsx` | `/explore` | Original project code / HTML/CSS | PROJECT-LOCAL — repository license pending |
| A21 | Floating callout & leader line | `ExploreExperience.tsx`, `ExploreExperience.css` | `/explore` | Original project code / HTML/SVG/CSS | PROJECT-LOCAL — repository license pending |
| A22 | Brand mark Volcano Explorer | `src/components/layout/SiteLayout.tsx` | Global | Original project code / inline SVG | PROJECT-LOCAL — repository license pending |

## 5. Konten Edukasi & Referensi

| ID | Nama aset | Path / komponen | Halaman penggunaan | Sumber / pembuat | Status lisensi |
|---|---|---|---|---|---|
| A23 | Data 6 komponen anatomi | `src/data/exploreComponents.ts` | `/explore` | Original project educational data | PROJECT-LOCAL — repository license pending |
| A24 | Data 7 tahap geologi | `src/features/ar/geologicalSimulation.ts` | `/ar` | Original project educational data | PROJECT-LOCAL — repository license pending |
| A25 | Data mitigasi | `src/data/mitigationContent.ts` | `/mitigation` | Original project educational data; rujukan PVMBG/BNPB | PROJECT-LOCAL — repository license pending |
| A26 | Ikon SVG mitigasi | `src/features/mitigation/MitigationExperience.tsx` | `/mitigation` | Original project code / inline SVG | PROJECT-LOCAL — repository license pending |
| A27 | Teks kredit footer & rujukan | `src/components/layout/SiteLayout.tsx` | Global | Original project copy + sumber PVMBG/BNPB | PROJECT-LOCAL — repository license pending |

## Catatan integrasi

- `public/assets/models/volcano-meshy-cutaway.glb` tetap menjadi model utama
  untuk `/ar` (preview non-AR) dan `/explore`.
- `VolcanoArScene.getSimulationRoot()` tetap tersedia untuk integrasi
  simulasi ke MindAR.
- Penanda `// TODO (Integrasi AR): Hubungkan grup 3D simulasi 7 tahap dari mode Non-AR ke anchor.group ini`
  tetap dipertahankan.
