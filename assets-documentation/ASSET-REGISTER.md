# Asset Register

Audit sumber kode, aset aktif, dan rujukan ilmiah `/explore` diperbarui pada
**23 Desember 2026**.
Registry ini hanya mencatat aset yang benar-benar dipakai oleh route aktif
`/`, `/explore`, `/ar`, dan `/mitigation`.

## Ringkasan aktif

**Total aset aktif: 34 entri.** Tidak ada model lama `/simulation`,
foto percobaan, SVG hero lama, atau source-copy dokumentasi yang dipakai
oleh aplikasi.

## 1. Model 3D & AR Target

| ID | Nama aset | Path / komponen | Halaman penggunaan | Sumber / pembuat | Status lisensi |
|---|---|---|---|---|---|
| A01 | Penampang gunung berapi utama | `public/assets/models/volcano-cutaway.glb` | `/ar`, `/explore` | Sumber dan pembuat asli belum terverifikasi | UNVERIFIED — bukti provenance dan hak penggunaan tidak tersedia |
| A02 | Kartu target SVG | `public/assets/markers/volcano-target.svg` | `/ar` | Sumber dan pembuat belum terverifikasi | UNVERIFIED — kepemilikan dan lisensi belum dikonfirmasi |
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

Semua SFX runtime adalah MP3 mono 44.1 kHz/96 kbps. Salinan arsip dengan
hash SHA-256 yang sama telah dihapus; aset runtime dan catatan lisensi tetap.

### Narasi 7 tahap — aktif untuk Preview 3D Non-AR

Ketujuh file `public/audio/narration/narration-stage-01.mp3` sampai
`narration-stage-07.mp3` tersedia untuk Preview 3D Non-AR. Metadata provenance
yang tertanam telah dibersihkan; pembuat, sumber, dan hak penggunaan audio
belum terverifikasi. Metadata teknis durasi dan ukuran dicatat di
[`../docs/audio-narration-assets.md`](../docs/audio-narration-assets.md).

| ID | Nama aset | Path | Tahap | Status lisensi |
|---|---|---|---|---|
| A28 | Narasi Tahap 1 | `public/audio/narration/narration-stage-01.mp3` | Tahap 1 — Kondisi Awal | UNVERIFIED — sumber dan hak penggunaan belum dikonfirmasi |
| A29 | Narasi Tahap 2 | `public/audio/narration/narration-stage-02.mp3` | Tahap 2 — Pembentukan Magma | UNVERIFIED — sumber dan hak penggunaan belum dikonfirmasi |
| A30 | Narasi Tahap 3 | `public/audio/narration/narration-stage-03.mp3` | Tahap 3 — Pergerakan Magma | UNVERIFIED — sumber dan hak penggunaan belum dikonfirmasi |
| A31 | Narasi Tahap 4 | `public/audio/narration/narration-stage-04.mp3` | Tahap 4 — Akumulasi Magma | UNVERIFIED — sumber dan hak penggunaan belum dikonfirmasi |
| A32 | Narasi Tahap 5 | `public/audio/narration/narration-stage-05.mp3` | Tahap 5 — Peningkatan Tekanan | UNVERIFIED — sumber dan hak penggunaan belum dikonfirmasi |
| A33 | Narasi Tahap 6 | `public/audio/narration/narration-stage-06.mp3` | Tahap 6 — Aktivitas Vulkanik | UNVERIFIED — sumber dan hak penggunaan belum dikonfirmasi |
| A34 | Narasi Tahap 7 | `public/audio/narration/narration-stage-07.mp3` | Tahap 7 — Erupsi | UNVERIFIED — sumber dan hak penggunaan belum dikonfirmasi |

## 3. Procedural Shaders & VFX Three.js

| ID | Nama aset | Path / komponen | Halaman penggunaan | Sumber / pembuat | Status lisensi |
|---|---|---|---|---|---|
| A11 | Magma shader & subduksi | `src/features/ar/volcanoShaders.ts`, `volcanoArScene.ts` | `/ar`, `/explore` | Implementasi tersimpan di repository; kepengarangan belum diverifikasi | PROJECT-LOCAL — repository license pending |
| A12 | Kubah lava & uap panas | `volcanoArScene.ts`, `proceduralTextures.ts` | `/ar` | Implementasi tersimpan di repository; kepengarangan belum diverifikasi | PROJECT-LOCAL — repository license pending |
| A13 | Initial Eruption Blast | `volcanoArScene.ts` | `/ar` | Implementasi tersimpan di repository; kepengarangan belum diverifikasi | PROJECT-LOCAL — repository license pending |
| A14 | Volcanic Bombs | `volcanoArScene.ts` | `/ar` | Implementasi tersimpan di repository; kepengarangan belum diverifikasi | PROJECT-LOCAL — repository license pending |
| A15 | Progressive Lava Flow | `volcanoShaders.ts`, `volcanoArScene.ts` | `/ar` | Implementasi tersimpan di repository; kepengarangan belum diverifikasi | PROJECT-LOCAL — repository license pending |
| A16 | Pyroclastic Surge | `volcanoArScene.ts`, `proceduralTextures.ts` | `/ar` | Implementasi tersimpan di repository; kepengarangan belum diverifikasi | PROJECT-LOCAL — repository license pending |
| A17 | Crater Blowout Shader | `volcanoShaders.ts`, `volcanoArScene.ts` | `/ar` | Implementasi tersimpan di repository; kepengarangan belum diverifikasi | PROJECT-LOCAL — repository license pending |
| A18 | Volcanic Rock Debris | `volcanoArScene.ts` | `/ar` | Implementasi tersimpan di repository; kepengarangan belum diverifikasi | PROJECT-LOCAL — repository license pending |

## 4. UI, Hero & Ilustrasi Vektor

| ID | Nama aset | Path / komponen | Halaman penggunaan | Sumber / pembuat | Status lisensi |
|---|---|---|---|---|---|
| A19 | Hero landscape canvas | `src/pages/HeroVolcanoLandscapeCanvas.tsx` | `/` | Implementasi tersimpan di repository; kepengarangan belum diverifikasi | PROJECT-LOCAL — repository license pending |
| A20 | Hotspot 3D-to-2D | `src/features/explore/ExploreExperience.tsx` | `/explore` | Implementasi tersimpan di repository; kepengarangan belum diverifikasi | PROJECT-LOCAL — repository license pending |
| A21 | Floating callout & leader line | `ExploreExperience.tsx`, `ExploreExperience.css` | `/explore` | Implementasi tersimpan di repository; kepengarangan belum diverifikasi | PROJECT-LOCAL — repository license pending |
| A22 | Brand mark Volcano Explorer | `src/components/layout/SiteLayout.tsx` | Global | Implementasi tersimpan di repository; kepengarangan belum diverifikasi | PROJECT-LOCAL — repository license pending |

## 5. Konten Edukasi & Referensi

| ID | Nama aset | Path / komponen | Halaman penggunaan | Sumber / pembuat | Status lisensi |
|---|---|---|---|---|---|
| A23 | Data 6 komponen anatomi dan sumber ilmiah | `src/data/exploreComponents.ts`, ditampilkan oleh `src/features/explore/ExploreExperience.tsx` | `/explore` | Data tersimpan di repository; rujukan ilmiah USGS, NPS, dan Geology.com dicatat per struktur | PROJECT-LOCAL — hak data belum dikonfirmasi; sumber konten dicantumkan per entri |
| A24 | Data 7 tahap geologi | `src/features/ar/geologicalSimulation.ts` | `/ar` | Data tersimpan di repository; kepengarangan belum diverifikasi | PROJECT-LOCAL — repository license pending |
| A25 | Data mitigasi | `src/data/mitigationContent.ts` | `/mitigation` | Data tersimpan di repository; referensi PVMBG/BNPB | PROJECT-LOCAL — repository license pending |
| A26 | Ikon SVG mitigasi | `src/features/mitigation/MitigationExperience.tsx` | `/mitigation` | Implementasi tersimpan di repository; kepengarangan belum diverifikasi | PROJECT-LOCAL — repository license pending |
| A27 | Teks kredit footer & rujukan | `src/components/layout/SiteLayout.tsx` | Global | Teks tersimpan di repository; kepengarangan belum diverifikasi | PROJECT-LOCAL — repository license pending |

## Catatan integrasi

- `public/assets/models/volcano-cutaway.glb` tetap menjadi model utama
  untuk `/ar` (preview non-AR) dan `/explore`.
- Pada `/explore`, model A01 dimuat di `ExploreExperience.tsx`; data A23
  memetakan enam hotspot ke struktur geologi dan sumber ilmiah yang tampil
  tepat di bawah deskripsi pada callout dan panel detail. Rujukan ilmiah
  bukan provenance atau lisensi aset visual.
- `VolcanoArScene.getSimulationRoot()` tetap tersedia untuk integrasi
  simulasi ke MindAR.
- Scene simulasi menambatkan grup model yang sama ke `anchor.group` pada mode
  AR; pengujian kamera smartphone fisik tetap dicatat terpisah di dokumen uji.
