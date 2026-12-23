# Registrasi Aset Narasi — `/ar` Non-AR dan WebAR

Dokumen ini mencatat tujuh aset narasi yang digunakan pada mode
**Pratinjau Penampang 3D (Non-AR)** dan **Kamera WebAR** di halaman `/ar`.
Kedua mode memakai `PreviewNarrationManager` yang sama. Pada WebAR, metadata
narasi disiapkan setelah kamera dimulai, tetapi audio tetap diam sampai
pengguna memulai simulasi setelah marker terdeteksi. File tersedia di
repositori. Metadata provenance tertanam telah dibersihkan; pembuat, sumber,
dan hak penggunaan belum dapat diverifikasi.

## Informasi berkas

- Bahasa: Indonesia
- Format: MP3
- Durasi dan ukuran berikut dicatat sebelum pembersihan metadata. Pembersihan
  menghapus metadata ID3, bukan frame audio.
- Sumber materi ilmiah untuk setiap tahap dirujuk terpisah di
  [`assets-documentation/references/source-links.md`](../assets-documentation/references/source-links.md).

## Registrasi tujuh aset

| File aset | Tahap | Status file | Durasi aktual | Ukuran | Sumber materi |
|---|---|---|---|---|---|
| `public/audio/narration/narration-stage-01.mp3` | Tahap 1 — Kondisi Awal Gunung Berapi | Tersedia dan dapat diputar | 23,875875 detik | 382.047 byte | USGS — Restful or restless? How we recognize volcanic 'unrest' |
| `public/audio/narration/narration-stage-02.mp3` | Tahap 2 — Proses Pembentukan Magma | Tersedia dan dapat diputar | 20,767313 detik | 332.310 byte | USGS — Dynamic Planet |
| `public/audio/narration/narration-stage-03.mp3` | Tahap 3 — Pergerakan Magma Menuju Kerak Bumi | Tersedia dan dapat diputar | 21,237500 detik | 339.833 byte | NPS — Volcanic Eruptions; USGS — Dike |
| `public/audio/narration/narration-stage-04.mp3` | Tahap 4 — Akumulasi Magma di Dapur Magma | Tersedia dan dapat diputar | 22,987750 detik | 367.837 byte | NPS — Volcanic Eruptions |
| `public/audio/narration/narration-stage-05.mp3` | Tahap 5 — Peningkatan Tekanan dan Eksolusi Gas | Tersedia dan dapat diputar | 21,080813 detik | 337.326 byte | NPS — Volcanic Eruptions |
| `public/audio/narration/narration-stage-06.mp3` | Tahap 6 — Aktivitas Vulkanik Menjelang Erupsi | Tersedia dan dapat diputar | 24,111000 detik | 385.809 byte | USGS — How can we tell when a volcano will erupt? |
| `public/audio/narration/narration-stage-07.mp3` | Tahap 7 — Erupsi Gunung Berapi | Tersedia dan dapat diputar | 22,987750 detik | 367.837 byte | USGS — How Do Volcanoes Erupt? |

Durasi diperoleh dari metadata audio browser. Semua file diuji sebagai
`audio/mpeg` dan dapat diputar oleh browser. Metadata provenance tertanam
tidak dipertahankan setelah pembersihan; catatan ini tidak mengklaim bahwa
audio dibuat oleh proyek.

## Naskah yang terkait dengan aset

Teks berikut disimpan sebagai naskah referensi. Kesesuaian kata demi kata
dengan rekaman MP3 belum diverifikasi.

### Tahap 1

Pada kondisi awal, struktur permukaan dan bawah permukaan gunung berapi berada
pada tingkat aktivitas dasar. Kondisi ini menjadi acuan untuk mengenali perubahan,
seperti meningkatnya gempa vulkanik, deformasi permukaan, atau perubahan emisi
gas. Dengan membandingkan aktivitas saat ini terhadap catatan jangka panjang,
para vulkanolog dapat melihat apakah sistem mulai berubah dari kondisi dasar.

### Tahap 2

Pada zona subduksi, lempeng samudra yang menunjam melepaskan fluida ke mantel
di atasnya. Fluida tersebut menurunkan temperatur leleh batuan mantel. Akibatnya,
sebagian mantel mengalami peleburan dan menghasilkan magma. Proses ini membantu
menjelaskan bagaimana magma dapat terbentuk pada wilayah subduksi.

### Tahap 3

Setelah terbentuk, magma memiliki densitas lebih rendah daripada batuan padat
di sekitarnya. Karena itu, magma cenderung naik akibat gaya apung. Dalam
perjalanannya, magma dapat bergerak melalui rekahan batuan atau jalur intrusi
yang disebut dike. Jalur ini membantu magma bergerak menuju bagian yang lebih
dekat dengan permukaan.

### Tahap 4

Ketika magma terus naik, magma dapat berkumpul di bagian bawah kerak bumi.
Pada wilayah tertentu, magma dapat membentuk dapur magma ketika gaya apung dan
tekanan terhadap batuan di sekitarnya mencapai kondisi keseimbangan. Dapur
magma menjadi ruang akumulasi sebelum magma bergerak lebih lanjut.

### Tahap 5

Ketika magma bergerak mendekati permukaan, tekanan di sekitarnya menurun.
Gas yang sebelumnya terlarut dalam magma mulai keluar dan membentuk gelembung.
Ekspansi gas meningkatkan tekanan dalam sistem. Tekanan tersebut dapat membantu
mendorong magma menuju permukaan melalui pipa atau rekahan batuan.

### Tahap 6

Ketika aktivitas sistem magmatik meningkat, pergerakan magma dapat memicu
peningkatan gempa vulkanik. Deformasi permukaan, perubahan aktivitas fumarola,
dan perubahan emisi gas juga dapat muncul. Gejala ini menjadi indikator
peningkatan aktivitas gunung berapi, tetapi tidak selalu berakhir dengan erupsi.

### Tahap 7

Ketika tekanan gas meningkat dan magma keluar ke permukaan, erupsi dapat
menghasilkan abu, fragmen batuan, dan material pijar. Bergantung pada
karakteristik magma dan tipe erupsi, aktivitas tersebut juga dapat membentuk
kolom erupsi atau aliran lava di lereng gunung. Setiap gunung dapat menunjukkan
kombinasi proses yang berbeda.

## Naskah tambahan

Naskah alternatif tujuh tahap dipelihara di
[`narration-scripts.md`](./narration-scripts.md). Kedua naskah merupakan
referensi editorial; tidak ada klaim bahwa keduanya transkrip persis aset MP3.
