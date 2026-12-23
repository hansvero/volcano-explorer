# 05 — Aset, Sumber, dan Lisensi

Dokumen ini menjadi pengantar kebijakan aset. Rincian inventaris dan bukti
verifikasi dipelihara di dokumentasi aset khusus agar informasi sumber dan
lisensi tidak disalin ke beberapa daftar.

## Dokumen rujukan

- [Register aset](../assets-documentation/ASSET-REGISTER.md): lokasi, fungsi,
  penggunaan, dan status aset aktif.
- [Audit sumber dan lisensi](../assets-documentation/SOURCE-LICENSE-AUDIT.md):
  temuan pemeriksaan, spesifikasi teknis, dan bukti sumber.
- [Ringkasan lisensi](../assets-documentation/LICENSE-SUMMARY.md): batas
  penggunaan dan kewajiban atribusi.
- [Tautan sumber](../assets-documentation/references/source-links.md):
  tautan audio, pustaka, dan referensi ilmiah.
- [Aset narasi](./audio-narration-assets.md) dan
  [naskah referensi](./narration-scripts.md): file audio dan teks editorial
  untuk tujuh tahap.

## Penggunaan utama

- Model `public/assets/models/volcano-cutaway.glb` dimuat bersama oleh
  `/explore` dan `/ar`. Scene memberi transformasi, material runtime, dan
  efek visual dari kode; model dan tekstur tidak diganti.
- Target `volcano-target.svg` dan data pelacakan `volcano.mind` digunakan
  pada mode Kamera WebAR di `/ar`.
- Efek suara tujuh tahap berada di `public/audio/`; narasi Preview Non-AR
  berada di `public/audio/narration/`.
- Enam hotspot `/explore` menghubungkan posisi pada model ke data struktur,
  penjelasan, dan sumber ilmiah. Referensi ilmiah mendukung materi, bukan
  asal-usul atau lisensi aset visual.
- Shader, VFX, antarmuka, dan teks aplikasi dirujuk melalui source code;
  status hak dan lisensi project-local yang belum memiliki bukti tetap
  ditandai belum terverifikasi.

## Ketentuan

1. Catat lokasi, fungsi, sumber, kreator, format, dan lisensi aset eksternal
   di register sebelum aset didistribusikan.
2. Jangan menyimpulkan asal, kepemilikan, atau lisensi dari format file,
   metadata generator, maupun sumber ilmiah yang ditautkan pada konten.
3. Pertahankan atribusi A09 sesuai CC BY-SA 4.0 dan informasi adaptasi audio
   di register, ringkasan lisensi, serta footer aplikasi.
4. Apabila provenance atau hak belum memiliki bukti, tandai sebagai belum
   terverifikasi dan jangan membuat klaim penggunaan yang lebih luas.
