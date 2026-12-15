# 05 — 3D Assets, Audio Sources & Licensing

## 1. Tujuan Dokumen
Dokumen ini merangkum seluruh aset media, model 3D, target pelacakan WebAR, efek suara, kode visual prosedural, serta sumber referensi yang benar-benar digunakan oleh empat halaman aktif **Volcano Explorer** (`/`, `/explore`, `/ar`, dan `/mitigation`).

Catatan bukti verifikasi per berkas, rincian teknis, serta tautan sumber langsung dipelihara secara lengkap pada [`assets-documentation/ASSET-REGISTER.md`](../assets-documentation/ASSET-REGISTER.md), [`assets-documentation/LICENSE-SUMMARY.md`](../assets-documentation/LICENSE-SUMMARY.md), dan [`assets-documentation/references/source-links.md`](../assets-documentation/references/source-links.md).

> **Catatan pembersihan aset:** Model generasi awal yang digunakan pada prototipe lama (`volcano.glb` dan `volcano-cross-section.glb`) telah dihapus dari repositori dan tidak lagi menjadi bagian dari produk.

---

## 2. Inventaris Aset Model 3D & Target WebAR

| ID Register | Nama Aset | Lokasi Berkas | Halaman Pemakai | Spesifikasi Teknis | Status Lisensi & Penggunaan |
|---|---|---|---|---|---|
| `A01` | Model penampang stratovolkano 3D utama | `public/assets/models/volcano-meshy-cutaway.glb` | `/explore`, `/ar` | Format glTF 2.0 Binary (`.glb`), mesh tunggal Y-up, tekstur dasar `2048×2048` tertanam, `0` *animation clip* bawaan | Digunakan terbatas untuk demonstrasi dan pembelajaran akademik proyek; bukti lisensi komersial penuh masih tercatat `UNVERIFIED` pada register aset |
| `A02` | Kartu target pelacakan gambar (SVG) | `public/assets/markers/volcano-target.svg` | `/ar` | Grafik vektor SVG `1200×1600`, kontras tinggi hitam-krem-oranye untuk lebar cetak `14 cm` | Aset internal buatan proyek (*project-local*); distribusi di luar proyek mengikuti konfirmasi lisensi repositori |
| `A03` | Berkas kompilasi target MindAR | `public/assets/markers/volcano.mind` | `/ar` | Target biner MindAR v2 hasil kompilasi luring dari `A02` menggunakan MindAR `1.2.5` | Turunan teknis dari `A02`; mengikuti status hak pakai `A02` |

*Catatan modifikasi runtime model 3D:* Berkas `volcano-meshy-cutaway.glb` pada penyimpanan tidak dimodifikasi secara biner. Penyesuaian skala penempatan, pendaran termal magma bertingkat, pergolakan permukaan dapur magma, dan deformasi kawah puncak diterapkan saat runtime melalui injeksi shader GLSL pada Three.js.

---

## 3. Inventaris Aset Efek Suara (Audio SFX 7 Tahap)
Seluruh efek suara bersumber dari **Wikimedia Commons** dengan status lisensi bebas yang terverifikasi, dikonversi menjadi format seragam **MP3 mono, 44.1 kHz, 96 kbps** agar ringan diunduh dan kompatibel penuh pada peramban seluler (termasuk Safari iOS dan Chrome Android). Salinan arsip dokumentasi disimpan di [`assets-documentation/audio/`](../assets-documentation/audio/README.md).

| ID Register | Berkas Runtime | Tahap Simulasi (`/ar`) | Judul Sumber & Kreator Asli | Lisensi | Kewajiban Atribusi |
|---|---|---|---|---|---|
| `A04` | `public/audio/01_normal_wind.mp3` | Tahap 1 — Kondisi Awal (`NORMAL`) | *Gentle breeze and birds singing* — **ezwa** (Wikimedia Commons) | Public Domain | Tidak wajib; dicantumkan pada kredit situs untuk transparansi sumber |
| `A05` | `public/audio/02_subduction_rumble.mp3` | Tahap 2 — Pembentukan Magma (`PEMBENTUKAN_MAGMA`) | *Earthquake* — **igel457** (Wikimedia Commons) | Public Domain | Tidak wajib; dicantumkan pada kredit situs |
| `A06` | `public/audio/03_magma_flow.mp3` | Tahap 3 — Pergerakan Magma (`PERGERAKAN_MAGMA`) | *Flowing-water-100019* — **Fg2** (Wikimedia Commons) | Public Domain | Tidak wajib; dicantumkan pada kredit situs |
| `A07` | `public/audio/04_magma_bubbling.mp3` | Tahap 4 — Akumulasi Magma (`AKUMULASI_MAGMA`) | *Water bubbles chortling* — **stephan** (Wikimedia Commons) | Public Domain | Tidak wajib; dicantumkan pada kredit situs |
| `A08` | `public/audio/05_gas_hiss.mp3` | Tahap 5 — Tekanan Gas (`PENINGKATAN_TEKANAN`) | *Water vaporizing on hot stones* — **natalie** (Wikimedia Commons) | Public Domain | Tidak wajib; dicantumkan pada kredit situs |
| `A09` | `public/audio/06_seismic_activity.mp3` | Tahap 6 — Aktivitas Vulkanik (`AKTIVITAS_VULKANIK`) | *Crackling sound produced by US earthquake records* — **Cosmia Nebula** (Wikimedia Commons) | **CC BY-SA 4.0** | **Wajib:** mencantumkan nama kreator, sumber, lisensi CC BY-SA 4.0, dan keterangan penyesuaian format/potongan |
| `A10` | `public/audio/07_eruption_boom.mp3` | Tahap 7 — Erupsi (`ERUPSI`) | *Explosion-LS100155* — **Fg2** (Wikimedia Commons) | Public Domain | Tidak wajib; dicantumkan pada kredit situs |

---

## 4. Visual Prosedural, Antarmuka Vektor & Materi Edukasi Orisinal Proyek
Selain model `.glb` dan ketujuh berkas audio di atas, seluruh visualisasi dinamika vulkanik serta grafik antarmuka dibangun secara orisinal di dalam kode sumber proyek (*project-local*):

| Kelompok ID | Komponen Aset | Lokasi Implementasi | Keterangan |
|---|---|---|---|
| `A11`–`A18` | Custom GLSL Shaders & Sistem VFX Three.js | `src/features/ar/volcanoShaders.ts`, `src/features/ar/volcanoArScene.ts`, `src/features/ar/proceduralTextures.ts` | Shader magma & X-Ray subduksi, kubah lava mendidih, uap panas, ledakan awal, 24 bom vulkanik, aliran lava lereng progresif, *pyroclastic surge*, shader *crater blowout*, dan 36 pecahan batu |
| `A19`–`A22` | Visualisasi Hero, Pin Hotspot, Floating Callout & Marka Logo | `src/pages/HeroVolcanoLandscapeCanvas.tsx`, `src/features/explore/ExploreExperience.tsx`, `src/components/layout/SiteLayout.tsx` | Kanvas lanskap vulkanik geometris pada beranda, pin proyeksi 3D-ke-2D, kartu dialog melayang bergaris penunjuk SVG, dan ikon marka identitas |
| `A23`–`A27` | Naskah Edukasi Anatomi, Tahapan Geologi, Mitigasi & Ikon SVG | `src/data/exploreComponents.ts`, `src/features/ar/geologicalSimulation.ts`, `src/data/mitigationContent.ts`, `src/features/mitigation/MitigationExperience.tsx` | Materi pembelajaran berbahasa Indonesia dan ikon vektor bahaya/tanda alam yang disusun merujuk pada pedoman PVMBG (MAGMA Indonesia) serta BNPB |

---

## 5. Aturan Kepatuhan Lisensi & Format Kredit pada Aplikasi
1. **Verifikasi Sebelum Integrasi:** Tidak diperkenankan menambahkan model 3D, tekstur, gambar, atau audio baru ke dalam folder `public/` sebelum URL sumber, nama pembuat, dan jenis lisensinya tercatat pada `assets-documentation/ASSET-REGISTER.md`.
2. **Kepatuhan Atribusi CC BY-SA 4.0 (`A09`):** Footer global pada `SiteLayout.tsx` menampilkan atribusi kreator audio secara terbuka di seluruh halaman aplikasi:
   > *Kredit audio: Cosmia Nebula (CC BY-SA 4.0), ezwa, igel457, Fg2, stephan, dan natalie via Wikimedia Commons. Materi mitigasi merujuk pada PVMBG (MAGMA Indonesia) & BNPB.*
3. **Larangan Klaim Kepemilikan Pihak Ketiga:** Penggunaan pustaka *open-source* Three.js (MIT) dan MindAR (MIT) maupun rujukan materi publik PVMBG/BNPB tidak boleh dituliskan seolah-olah lembaga atau pembuat pustaka tersebut memberikan dukungan resmi (*endorsement*) terhadap proyek ini.
