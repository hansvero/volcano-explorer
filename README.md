# Volcano Explorer

Media pembelajaran vulkanologi interaktif berbasis web, penampang anatomi 3D, simulasi proses geologi 7 tahap, audio terintegrasi, dan Web Augmented Reality (WebAR).

## Status Dokumentasi
Dokumentasi proyek versi 2.0 — 15 Desember 2026.

## Mulai Membaca
1. [docs/00-PROJECT-OVERVIEW.md](./docs/00-PROJECT-OVERVIEW.md) — gambaran proyek, tujuan, dan ruang lingkup 4 halaman aktif.
2. [docs/01-TEAM-ROLES.md](./docs/01-TEAM-ROLES.md) — pembagian tanggung jawab tim dan kontrak integrasi WebAR.
3. [docs/03-TECHNICAL-ARCHITECTURE.md](./docs/03-TECHNICAL-ARCHITECTURE.md) — tumpukan teknologi, struktur direktori, serta arsitektur Three.js, MindAR, dan Web Audio API.
4. [docs/09-DEVELOPMENT-STANDARDS.md](./docs/09-DEVELOPMENT-STANDARDS.md) — standar rekayasa perangkat lunak, manajemen memori WebGL/Audio, dan ketepatan ilmiah.

## Indeks Dokumentasi (`docs/`)
- [00-PROJECT-OVERVIEW.md](./docs/00-PROJECT-OVERVIEW.md) — Identitas proyek, tujuan, dan ruang lingkup v2.0
- [01-TEAM-ROLES.md](./docs/01-TEAM-ROLES.md) — Pembagian tugas Member A & Member B
- [02-FUNCTIONAL-REQUIREMENTS.md](./docs/02-FUNCTIONAL-REQUIREMENTS.md) — Spesifikasi fungsional 4 route aktif
- [03-TECHNICAL-ARCHITECTURE.md](./docs/03-TECHNICAL-ARCHITECTURE.md) — Arsitektur teknis & `VolcanoArScene.getSimulationRoot()`
- [04-UI-UX-GUIDELINES.md](./docs/04-UI-UX-GUIDELINES.md) — Pedoman desain editorial *dark mode* & tata letak antarmuka
- [05-3D-ASSETS-SOURCES-LICENSING.md](./docs/05-3D-ASSETS-SOURCES-LICENSING.md) — Inventaris model 3D, target AR, 7 audio SFX, dan lisensi
- [06-STORYBOARD-AND-SIMULATION.md](./docs/06-STORYBOARD-AND-SIMULATION.md) — Rancangan naratif, visual prosedural, dan audio Simulasi Geologi 7 Tahap
- [07-DEVELOPMENT-ROADMAP.md](./docs/07-DEVELOPMENT-ROADMAP.md) — Peta jalan pengembangan & status milestone
- [08-TESTING-AND-ACCEPTANCE.md](./docs/08-TESTING-AND-ACCEPTANCE.md) — Skenario pengujian (`T01`–`T15`) & kriteria penerimaan WebAR
- [09-DEVELOPMENT-STANDARDS.md](./docs/09-DEVELOPMENT-STANDARDS.md) — Standar kode TypeScript, memori WebGL/Audio, dan validasi ilmiah
- [10-DEVELOPMENT-LOG.md](./docs/10-DEVELOPMENT-LOG.md) — Catatan perkembangan kronologis & *Architecture Decision Records*
- [WEBAR-HTTPS-TESTING.md](./docs/WEBAR-HTTPS-TESTING.md) — Panduan pengujian kamera smartphone melalui Cloudflare HTTPS Quick Tunnel

## Menjalankan Proyek
Aplikasi dibangun di atas React 19, TypeScript, Vite, Three.js `0.160.0`, MindAR `1.2.5`, dan Web Audio API. Jalankan dari direktori root proyek:

```bash
npm install
npm run dev
```

Pemeriksaan tipe TypeScript, pengujian unit Vitest, dan build produksi:

```bash
npm run typecheck
npm test
npm run build
npm run preview
```

## Ringkasan Kondisi Produk Saat Ini
- **Empat halaman aktif:** Beranda (`/`), Eksplorasi Anatomi 3D (`/explore`), WebAR & Simulasi Geologi 7 Tahap (`/ar`), serta Edukasi Mitigasi (`/mitigation`).
- **`/explore`:** Menampilkan penampang stratovolkano 3D dan zona subduksi dalam kondisi tenang, 6 titik interaksi (*3D-to-2D projected hotspots*), *smooth camera focus*, kartu dialog putih melayang (*floating callout*) bergaris penunjuk oranye, dan panel detail anatomi.
- **`/ar`:** Memadukan mode **Pratinjau Penampang 3D (Non-AR)** (selesai) dan mode **Kamera WebAR (MindAR)** dengan target `volcano.mind`, kontrak `VolcanoArScene.getSimulationRoot()`, custom GLSL shaders, sistem partikel erupsi 7 tahap, serta 7 efek suara `.mp3`.
- **`/mitigation`:** Menyediakan selector 4 tingkat status gunung api PVMBG, tab 3 fase keselamatan, 6 kartu deteksi dini tanda alam, 5 kartu bahaya vulkanik, serta rujukan resmi MAGMA Indonesia (PVMBG) dan BNPB.
- **Validasi perangkat fisik:** Penyambungan akhir grup simulasi ke `anchor.group` MindAR dan pengujian kamera belakang pada smartphone fisik melalui HTTPS tetap menjadi syarat kelulusan akhir WebAR sesuai [docs/08-TESTING-AND-ACCEPTANCE.md](./docs/08-TESTING-AND-ACCEPTANCE.md).

Lihat pula [assets-documentation/README.md](./assets-documentation/README.md) dan [assets-documentation/ASSET-REGISTER.md](./assets-documentation/ASSET-REGISTER.md) untuk daftar lengkap sumber serta lisensi aset aktif.
