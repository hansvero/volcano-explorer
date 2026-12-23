# Pengujian WebAR melalui HTTPS Quick Tunnel

Panduan ini menjelaskan cara menjalankan server pengembangan Vite secara lokal dan meneruskannya sementara melalui **Cloudflare HTTPS Quick Tunnel** agar fitur kamera WebAR, model penampang 3D, dan efek suara 7 tahap pada halaman `/ar` dapat diuji langsung menggunakan smartphone fisik. Metode ini dikhususkan untuk sesi pengujian lapangan, bukan untuk hosting produksi permanen.

## 1. Persyaratan Pengujian
- Komputer Windows dengan Node.js, npm, dan repositori **Volcano Explorer**.
- Utilitas `cloudflared` untuk Windows.
- Smartphone fisik dengan kamera belakang dan peramban modern yang mendukung WebGL 2, WebRTC (`getUserMedia`), serta Web Audio API (disarankan **Google Chrome** pada Android atau **Safari** pada iPhone/iPad).
- Koneksi internet aktif pada komputer dan smartphone (tidak wajib berada pada jaringan Wi-Fi yang sama).
- Kartu target ekspedisi (`volcano-target.svg`) yang dicetak di kertas atau ditampilkan pada layar perangkat kedua.

> **Penting:** Peramban seluler mewajibkan konteks aman (**HTTPS**) untuk mengizinkan akses kamera belakang. Membuka server lokal melalui alamat IP LAN `http://192.168.x.x:5173` pada ponsel akan menyebabkan `navigator.mediaDevices.getUserMedia` ditolak oleh peramban.

---

## 2. Instalasi `cloudflared` di Windows
Unduh paket **Windows 64-bit MSI** atau berkas executable resmi dari Cloudflare:
- [Cloudflare Tunnel Downloads](https://developers.cloudflare.com/tunnel/downloads/)
- [Cloudflare `cloudflared` GitHub Releases](https://github.com/cloudflare/cloudflared/releases/latest)

Setelah terpasang, buka terminal PowerShell baru dan pastikan versi terdeteksi:

```powershell
cloudflared --version
```

Apabila menggunakan berkas portabel (misalnya disimpan di `%LOCALAPPDATA%\Programs\cloudflared\cloudflared.exe`), jalankan melalui jalur lengkapnya:

```powershell
& "$env:LOCALAPPDATA\Programs\cloudflared\cloudflared.exe" --version
```

Quick Tunnel dapat langsung digunakan tanpa memerlukan akun Cloudflare, token autentikasi, maupun nama domain khusus.

---

## 3. Menjalankan Server Pengembangan Vite (Terminal 1)
1. Buka **Terminal 1** pada direktori root repositori (`volcano-explorer`).
2. Jalankan server pengembangan pada antarmuka loopback lokal:

   ```powershell
   npm run dev -- --host 127.0.0.1
   ```

3. Pastikan terminal menampilkan alamat lokal aktif, umumnya `http://127.0.0.1:5173/`.
4. Biarkan Terminal 1 tetap berjalan selama sesi pengujian. Apabila port `5173` sedang terpakai dan Vite memilih port lain, sesuaikan nomor port tersebut pada perintah tunnel di bagian berikutnya.

---

## 4. Membuka Jalur HTTPS Quick Tunnel (Terminal 2)
1. Buka **Terminal 2** secara terpisah.
2. Jalankan perintah Quick Tunnel dengan meneruskan header `Host` ke `localhost:5173` agar pemeriksaan keamanan *host* bawaan Vite tetap terjaga:

   ```powershell
   cloudflared tunnel --url http://127.0.0.1:5173 --http-host-header localhost:5173
   ```

   *(Jika memakai executable portabel yang belum masuk ke `PATH`:)*

   ```powershell
   & "$env:LOCALAPPDATA\Programs\cloudflared\cloudflared.exe" tunnel --url http://127.0.0.1:5173 --http-host-header localhost:5173
   ```

3. Tunggu hingga `cloudflared` mencetak URL publik sementara berakhiran `.trycloudflare.com`, contohnya:
   `https://random-words.trycloudflare.com`
4. Jangan mematikan `server.allowedHosts` pada `vite.config.ts`; opsi `--http-host-header localhost:5173` sudah cukup agar Vite melayani permintaan tunnel dengan aman.

---

## 5. Menyiapkan Kartu Target Pelacakan (`volcano-target.svg`)
- Buka halaman `/ar` lalu tekan **Unduh kartu target**, atau akses langsung `https://<host-tunnel>/assets/markers/volcano-target.svg`.
- **Opsi terbaik (Cetak Fisik):** Cetak kartu secara utuh tanpa terpotong dengan lebar sekitar **14 cm** pada kertas tidak mengilap (*matte*) agar kamera tidak terganggu pantulan lampu.
- **Opsi alternatif (Layar Kedua):** Tampilkan `volcano-target.svg` pada layar laptop/tablet lain dengan rasio asli `3:4` dan kecerahan layar yang cukup tanpa pantulan silau. Jangan menampilkan kartu target pada ponsel yang sama dengan yang digunakan memindai.

---

## 6. Prosedur Pengujian pada Smartphone Fisik
1. Buka URL `https://<host-tunnel>.trycloudflare.com` pada peramban smartphone dan periksa keempat halaman (`/`, `/explore`, `/ar`, `/mitigation`).
2. Masuk ke halaman `/ar` (`https://<host-tunnel>.trycloudflare.com/ar`).
3. Tekan tombol **Mulai kamera** dan pilih **Izinkan (Allow)** saat peramban meminta izin akses kamera belakang.
4. Arahkan kamera ke kartu target hingga indikator berubah menjadi **Target terdeteksi — siap disimulasikan** dan objek penampang stratovolkano 3D tertambat stabil di atas kartu.
5. Pastikan indikator persiapan audio selesai dan ponsel tidak berada dalam mode hening perangkat keras (*silent switch* pada iOS). Tekan **Mulai Simulasi** untuk menguji narasi serta SFX pada **Tahap 1 s/d Tahap 7**. Pastikan marker yang baru terdeteksi tidak memutar audio; uji tombol **Jeda/Lanjutkan**, replay dan mute narasi, mute SFX, perpindahan tahap, serta reset.
6. Arahkan kamera menjauh dari kartu. Simulasi dan semua audio harus dijeda; arahkan kembali ke kartu lalu tekan **Lanjutkan** untuk meneruskan dari posisi terakhir. Pelacakan yang pulih tidak boleh memutar ulang audio dengan sendirinya.
7. Catat spesifikasi perangkat, sistem operasi, versi browser, kelancaran visual, serta bukti tangkapan layar/rekaman layar ke dalam [08-TESTING-AND-ACCEPTANCE.md](./08-TESTING-AND-ACCEPTANCE.md) dan [10-DEVELOPMENT-LOG.md](./10-DEVELOPMENT-LOG.md).

---

## 7. Mengakhiri Sesi Pengujian
1. Tekan `Ctrl + C` pada **Terminal 2** untuk menutup URL publik Quick Tunnel.
2. Tekan `Ctrl + C` pada **Terminal 1** untuk menghentikan server Vite.

---

## 8. Tabel Pemecahan Masalah (Troubleshooting)

| Gejala / Masalah | Pemeriksaan & Langkah Penyelesaian |
|---|---|
| **HTTP 403 / `Blocked request. This host is not allowed`** | Pastikan perintah `cloudflared` menyertakan `--http-host-header localhost:<port>` yang persis sama dengan port aktif Vite (misal `localhost:5173`). Jika sesi tunnel terputus, mulai ulang `cloudflared` untuk memperoleh URL baru. |
| **HTTP 404 pada Route atau Aset** | Pastikan port tunnel sesuai dengan port Vite untuk repositori ini dan jalur aset runtime sesuai struktur aktual:<ul><li>Route halaman: `/`, `/explore`, `/ar`, `/mitigation`</li><li>Model penampang 3D: `/assets/models/volcano-cutaway.glb`</li><li>Target pelacakan MindAR: `/assets/markers/volcano.mind`</li><li>Kartu target cetak: `/assets/markers/volcano-target.svg`</li><li>Audio 7 tahap: `/audio/01_normal_wind.mp3`, `/audio/02_subduction_rumble.mp3`, `/audio/03_magma_flow.mp3`, `/audio/04_magma_bubbling.mp3`, `/audio/05_gas_hiss.mp3`, `/audio/06_seismic_activity.mp3`, dan `/audio/07_eruption_boom.mp3`</li></ul> |
| **Kamera Ditolak atau Layar Hitam** | Pastikan alamat di ponsel diawali `https://` (bukan `http://`). Periksa pengaturan izin situs pada browser untuk mengizinkan kamera, tutup aplikasi kamera lain yang sedang berjalan di latar belakang, muat ulang halaman, lalu tekan **Mulai kamera**. |
| **Model 3D atau Target Gagal Dimuat** | Periksa tab *Network* pada alat pengembang jarak jauh (*remote debugging*) atau log Terminal 1: pastikan `volcano-cutaway.glb` (`model/gltf-binary`), `volcano-target.svg` (`image/svg+xml`), dan `volcano.mind` seluruhnya mengembalikan status `HTTP 200`. |
| **Audio Tidak Terdengar di Smartphone** | Matikan sakelar mode senyap fisik (terutama pada iPhone/iPad), pastikan ikon SFX di pojok kanan atas viewport `/ar` aktif (`🔊`), serta pastikan status narasi tidak menunjukkan audio diblokir/tidak tersedia. Tekan **Mulai Simulasi** atau **Lanjutkan** untuk membuka `AudioContext` melalui interaksi pengguna. Periksa status `HTTP 200` (`audio/mpeg`) untuk berkas `/audio/01_normal_wind.mp3` s/d `/audio/07_eruption_boom.mp3` dan `narration-stage-01.mp3` s/d `narration-stage-07.mp3`. |
| **Pelacakan Kartu Target Kurang Stabil** | Pastikan seluruh batas tepi kartu target masuk ke dalam bidang pandang kamera, hindari bayangan tajam atau pantulan lampu mengilap pada permukaan kartu/layar, dan jaga jarak kamera sekitar `25–45 cm` dari kartu berukuran `14 cm`. |

---

## 9. Catatan Keamanan & Verifikasi Jalur Lokal
- Selama proses `cloudflared` berjalan, URL `.trycloudflare.com` dapat diakses melalui internet publik oleh siapa saja yang mengetahui tautannya. Bagikan tautan hanya kepada penguji internal dan segera matikan tunnel seusai pengujian.
- Seluruh permintaan aset model (`/assets/models/volcano-cutaway.glb`), marker (`/assets/markers/volcano.mind` & `/assets/markers/volcano-target.svg`), serta ketujuh berkas audio (`/audio/01_normal_wind.mp3` s/d `/audio/07_eruption_boom.mp3`) menggunakan path relatif pada *origin* yang sama (*same-origin HTTPS*), sehingga terbebas dari pemblokiran *mixed content* maupun masalah CORS.

Referensi resmi:
- [Cloudflare Quick Tunnels Documentation](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/)
- [Cloudflare Tunnel Downloads](https://developers.cloudflare.com/tunnel/downloads/)
