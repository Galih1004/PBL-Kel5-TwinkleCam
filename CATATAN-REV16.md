# Catatan Rev16 — perbaikan halaman kosong / crash saat pindah halaman

## Penyebab halaman Photobooth kosong
| # | Masalah | Dampak | Perbaikan |
|---|---------|--------|-----------|
| 1 | `menu/photobooth.php` **terpotong** di tengah tag (baris 116, tanpa `</html>` dan tanpa satu pun `<script src>`) | `layout.js` & `photobooth.js` tidak pernah dimuat, jadi header kosong dan semua langkah tersembunyi (hanya stepper tampil) | Bagian yang hilang dipulihkan dari riwayat git (`menu/photobooth.html` sebelum komit 40d2151), digabung dengan kepala PHP terbaru |
| 2 | `assets/js/photobooth.js` kehilangan satu blok: `closePeer`, `qPeer`, `setQ`, `qrDraw`, `PEER_OPTS`, `CHUNK`, `SMP`, handler `#btnAlbum` & `#btnSample`, peringatan `#fileNote` | Berpindah dari langkah Hasil/Terima/Join melempar `ReferenceError` dan halaman macet. Tombol "Simpan ke album" & "Foto contoh" tidak berfungsi, fitur QR rusak | Blok dipulihkan persis dari versi lama yang utuh |
| 3 | Menu "Riwayat Album" mengarah ke `menu/album.php`, padahal filenya `menu/menu.php` | Klik menu = 404 | `PAGES.album` di `layout.js` dan tujuan `?next=album` di `login.js` diarahkan ke `menu/menu.php` |
| 4 | `akun/logout.php` tidak ada | Logout memberi 404 dan session PHP tetap hidup | File dibuat (hapus session lalu kembali ke Beranda) |
| 5 | `fetch("/api/...")` memakai alamat absolut | Di XAMPP (`localhost/PBL-Kel5-TwinkleCam/`) menjadi `localhost/api/...` = 404, login & album gagal | Pakai `TC.api("auth")` dst. -> `<root>/api/auth.php`. Alamat gambar `/assets/uploads/..` dari server ikut dikoreksi di `albumdb.js` |
| 6 | `?next=booth` tidak dikenali `login.js` | Setelah login dari Photobooth kembali ke Beranda | `booth` dan `photobooth` sama-sama menuju Photobooth |

## Jaring pengaman (supaya tidak kosong lagi)
- `layout.js`: bila ada error JavaScript, muncul bar "Ups, halaman ini belum termuat sempurna" dengan tombol **Muat ulang** dan **Ke Beranda**.
- Semua halaman PHP: `<header>` berisi menu statis cadangan (diganti otomatis oleh `layout.js`) dan `<noscript>`.
- `photobooth.js`: perpindahan langkah tidak lagi error bila sebuah `<section>` tidak ada.

## Cara cek cepat
1. Buka `http://localhost/PBL-Kel5-TwinkleCam/index.php`, klik **Mulai foto sekarang**: langkah "Pilih tata letak" harus tampil.
2. Klik semua menu header dan footer: tidak boleh ada 404.
3. Di Photobooth coba **Foto contoh**, lanjut sampai Simpan, lalu kembali ke langkah 1.

## Belum disentuh (dari pemeriksaan sebelumnya)
- Cadangan `JWT_SECRET` dan password DB di kode (`api/auth.php`, `config/db.php`).
- `sw.js` (PWA) tidak ada; pendaftarannya aman karena sudah di-`catch`, tapi fitur offline belum aktif.
- Upload foto ke `assets/uploads` tidak akan jalan di Vercel (disk hanya-baca).
