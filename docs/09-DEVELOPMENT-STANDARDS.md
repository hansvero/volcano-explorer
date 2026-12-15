# 09 — Development & Engineering Standards

## 1. Tujuan Dokumen
Dokumen ini menetapkan standar rekayasa perangkat lunak yang wajib dipatuhi oleh seluruh anggota tim pengembang **Volcano Explorer**. Pedoman ini menjaga konsistensi kualitas kode TypeScript, keamanan pengelolaan memori grafika WebGL dan Web Audio API, ketertiban lisensi aset, keandalan pelacakan WebAR, serta ketepatan ilmiah materi vulkanologi.

## 2. Standar Kode TypeScript & Arsitektur React
- **Ketat terhadap Tipe Statis (`Strict TypeScript`):** Hindari penggunaan tipe `any` tanpa alasan teknis yang sah. Definisikan antarmuka (*interface*) dan tipe *union* secara eksplisit untuk seluruh state tahapan geologi, parameter shader, komponen anatomi, serta struktur data mitigasi.
- **Pemisahan Tanggung Jawab (*Separation of Concerns*):**
  - **Komponen UI React (`.tsx`):** Bertanggung jawab atas struktur DOM, aksesibilitas ARIA, penanganan peristiwa pengguna, dan sinkronisasi tampilan status.
  - **Data & Naskah Edukasi (`src/data/`):** Menyimpan konstanta teks ilmiah, koordinat komponen anatomi, dan materi mitigasi terpisah dari logika rendering.
  - **Mesin Grafika, Simulasi & Audio (`src/features/ar/`, `src/features/explore/`):** Mengelola siklus hidup scene Three.js, shader GLSL, state machine 7 tahap, proyeksi koordinat, dan `AudioContext` secara modular sehingga dapat diuji secara unit tanpa bergantung pada pohon DOM penuh.
- **Keterandalan Interaksi UI:** Setiap tombol yang dirender wajib memiliki fungsi nyata atau atribut `disabled` yang akurat sesuai state berjalan. Seluruh tampilan pemuatan (*loading*), ketiadaan kamera, dan galat pemuatan berkas wajib memiliki umpan balik berbahasa Indonesia yang informatif.
- **Disiplin Ketergantungan (*Dependency Hygiene*):** Dilarang menambahkan pustaka eksternal baru ke `package.json` tanpa kebutuhan teknis yang nyata serta persetujuan kedua anggota tim.

## 3. Manajemen Memori WebGL (Three.js) & Web Audio API
Peramban pada smartphone memiliki batas memori GPU dan audio yang ketat. Setiap pengembangan fitur 3D dan suara wajib mengikuti aturan berikut:
- **Nol Alokasi Objek Baru di Dalam Render Loop:** Dilarang membuat instance `new THREE.Vector3()`, `new THREE.Color()`, `BufferGeometry`, `Material`, atau `Texture` baru pada setiap siklus `requestAnimationFrame` / `setAnimationLoop`. Gunakan variabel vektor kerja (*scratch objects*) dan perbarui array `Float32Array` pra-alokasi (`DynamicDrawUsage`) maupun matriks `InstancedMesh`.
- **Pembersihan Sumber Daya eksplisit (`dispose`):** Saat komponen React dilepas (*unmount*) atau ketika beralih antara mode Kamera WebAR dan Pratinjau 3D:
  - Hentikan loop animasi (`renderer.setAnimationLoop(null)`).
  - Panggil `.dispose()` pada seluruh geometri, material prosedural, tekstur Canvas 2D, `OrbitControls`, dan `WebGLRenderer`, sambil melindungi tekstur asli yang masih digunakan bersama jika diperlukan.
  - Hentikan seluruh `MediaStreamTrack` video kamera (`track.stop()`) dan hapus elemen `<video>` MindAR dari DOM agar indikator kamera perangkat benar-benar mati.
- **Pengelolaan Web Audio API:**
  - Inisialisasi dan pembukaan kunci (`AudioContext.resume()`) hanya dilakukan sebagai respons atas interaksi langsung pengguna agar patuh terhadap kebijakan autoplay Safari iOS dan Chrome Android.
  - Gunakan penjadwalan `GainNode` (`linearRampToValueAtTime`) untuk transisi *crossfade* dan jeda guna mencegah bunyi klik/letupan (*audio popping*).
  - Bungkus pemuatan dan dekode berkas `.mp3` dalam blok penanganan galat non-fatal sehingga kegagalan satu berkas suara tidak pernah menghentikan simulasi 3D.

## 4. Tata Kelola Aset & Kepatuhan Lisensi
- **Verifikasi Sumber Sebelum Komit:** Setiap berkas model 3D, marker, gambar, maupun audio di dalam `public/` wajib memiliki catatan pembuat, URL sumber asli, jenis lisensi, dan spesifikasi teknis di [`assets-documentation/ASSET-REGISTER.md`](../assets-documentation/ASSET-REGISTER.md).
- **Larangan Rekayasa Data Lisensi:** Dilarang menebak atau mengarang nama kreator, pranala sumber, maupun status lisensi. Apabila suatu aset masih memerlukan kelengkapan bukti lisensi tambahan, tandai statusnya secara jujur pada register aset.
- **Pelestarian Berkas Sumber & Atribusi:** Jangan memodifikasi biner model `.glb` utama secara destruktif bila efek visual dapat dicapai melalui transformasi runtime atau injeksi shader GLSL. Pertahankan kredit atribusi yang diwajibkan lisensi (seperti CC BY-SA 4.0 untuk efek suara terkait) agar tetap terlihat pada aplikasi dan dokumentasi.

## 5. Standar Implementasi & Validasi WebAR
- **Pemisahan Tegas AR vs Non-AR:** Mode Pratinjau Penampang 3D disediakan sebagai sarana belajar tanpa kamera dan tidak boleh diklaim sebagai pengalaman WebAR. Fitur WebAR wajib mengaktifkan kamera perangkat dan melakukan pelacakan target gambar nyata menggunakan MindAR (`volcano.mind`).
- **Kontrak Grup Simulasi Terpadu:** Seluruh objek visual simulasi 7 tahap harus berada di bawah grup induk yang diakses melalui `VolcanoArScene.getSimulationRoot()` sehingga posisi, skala, pencahayaan, dan partikel selalu sinkron ketika ditambatkan pada `anchor.group` MindAR.
- **Kewajiban Konteks Aman & Privasi:** Uji kamera seluler selalu dijalankan melalui koneksi HTTPS (misalnya Cloudflare Quick Tunnel atau hosting produksi HTTPS). Umpan kamera pengguna tidak boleh direkam, disimpan ke penyimpanan lokal, ataupun dikirim keluar perangkat.
- **Validasi Perangkat Nyata:** Keberhasilan kompilasi kode di komputer desktop bukan bukti kelulusan fitur WebAR. Kelulusan WebAR wajib dibuktikan pada smartphone fisik dan dicatat di [08-TESTING-AND-ACCEPTANCE.md](./08-TESTING-AND-ACCEPTANCE.md).

## 6. Standar Akurasi Ilmiah Vulkanologi
- Gunakan terminologi kebumian yang tepat: bedakan **magma** (di bawah permukaan) dari **lava** (di permukaan), **abu vulkanik** (fragmen batuan/gelas halus) dari **asap** atau **uap/gas vulkanik**, serta **awan panas (aliran piroklastik)** dari **aliran lava** dan **lahar**.
- Sajikan tahapan simulasi sebagai model pembelajaran sebab-akibat yang bersifat ilustratif; hindari kalimat deterministik yang menyiratkan bahwa setiap gunung berapi pasti melewati urutan waktu atau tipe letusan yang seragam.
- Jangan menampilkan hitung mundur prediksi letusan nyata atau peta zona aman operasional tanpa otorisasi resmi. Selalu arahkan pengguna untuk mematuhi rekomendasi resmi **PVMBG (MAGMA Indonesia — Badan Geologi ESDM)** dan **BNPB/BPBD**.

## 7. Prosedur Perubahan & Verifikasi Rilis
Sebelum menyelesaikan setiap perubahan fitur atau pembaruan kode:
1. Periksa dampak perubahan terhadap keempat route aktif (`/`, `/explore`, `/ar`, `/mitigation`) dan kontrak integrasi antaranggota tim.
2. Jalankan rangkaian verifikasi wajib:
   - `npm run typecheck`
   - `npm test`
   - `npm run build`
3. Perbaiki seluruh galat tipe atau kegagalan tes yang muncul hingga seluruh pemeriksaan lulus bersih.
4. Perbarui dokumen terkait di `docs/` atau `assets-documentation/` apabila terdapat perubahan arsitektur, perilaku fitur, atau aset media, lalu catat ringkasannya pada [10-DEVELOPMENT-LOG.md](./10-DEVELOPMENT-LOG.md).
