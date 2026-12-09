# Catatan Rev19: Undang teman (room foto bersama) dengan antarmuka khusus HP

## Yang baru
| # | Permintaan | Hasil |
|---|---|---|
| 1 | Antarmuka khusus teman (wajib mobile, untuk scan QR) | Halaman baru `menu/gabung.php` + `assets/js/gabung.js` + `assets/css/gabung.css`: layar penuh HP (dvh, safe-area, tombol 44px). Dibuka dari QR. Kalau dibuka di komputer muncul gerbang "Buka di HP" (dengan QR halaman itu) dan tombol "Tetap lanjutkan" untuk keperluan uji. |
| 2 | Hanya teman yang punya tampilan mobile, pengundang tetap | Pengundang tetap memakai `menu/photobooth.php`. QR/link undangan sekarang mengarah ke `gabung.php`. Tautan lama `photobooth.php#/join/<id>` otomatis dialihkan ke halaman baru. Kode "join" lama di `photobooth.js` dihapus. |
| 3 | Ganjil = pengundang, genap = teman | Foto ke-1,3,5,7 = pengundang. Foto ke-2,4,6,8 = teman, satu foto per teman sesuai urutan masuk. Penanda urutan (angka, "milikmu", selesai) tampil di HP teman. Aturan ada di satu tempat: `room-proto.js` (`ownerOf`). |
| 4 | Chat di dalam room | Chat grup pengundang dan semua teman (gaya bubble + avatar + jam seperti contohmu). Pengundang: tombol 💬 melayang + lencana belum dibaca, panel kanan-bawah. Teman: tombol 💬 + lembar penuh layar. Riwayat 30 pesan terakhir dikirim ke teman yang baru masuk atau tersambung ulang. Pesan dibersihkan (tanpa HTML), batas 200 karakter. |
| 5 | Edit bersama, hasil hanya lewat pengundang | Setelah semua foto masuk dan pengundang masuk ke langkah Hias, tiap teman melihat pratinjau langsung (JPEG 560px dari pengundang) dan bisa **menempel stiker** (ketuk fotonya, maks 6 per teman, bisa dibatalkan), **memilih filter**, dan **menulis teks**. Semua diterapkan ke hasil pengundang. Begitu pengundang membuka Hasil, HP teman berhenti di layar "Selesai". Teman tidak pernah menerima hasil akhir, pratinjau hasil, atau tombol unduh. Simpan dan unduh hanya di perangkat pengundang. |
| 6 | Jumlah teman sebelum masuk room | Tombol "Undang teman" membuka panel: pilih 1-4 teman. Jumlah itu menentukan jumlah grid: **N teman = 2N foto**. Pilihan: 1 teman = 2 foto (Strip 2), 2 = 4 foto, 3 = 6 foto (3×2), 4 = 8 foto (4×2). Ada pratinjau urutan "1 Kamu, 2 Teman 1, ...". Foto lama dihapus karena jumlah foto berubah (ada peringatan). |

## Soal "max 8 untuk 4x2": tafsiran yang saya pakai (mohon dicek)
Aturanmu "ganjil = pengundang, genap = teman" artinya pengundang selalu memegang separuh foto. Karena grid terbesar adalah 4×2 = 8 foto, maksimal ada 4 foto genap, jadi **maksimal 4 teman** supaya setiap teman kebagian satu foto. Jadi angka 8 saya baca sebagai **8 foto/grid**, bukan 8 teman.
Kalau maksudmu 8 teman, ada dua pilihan dan keduanya perlu keputusan produk:
- Semua orang (pengundang + 7 teman) mendapat 1 foto bergantian (aturan ganjil/genap diganti rotasi per orang).
- 8 teman tetap, tapi sebagian teman hanya menjadi penonton, ikut chat dan hias.
Batas ini ada di satu tempat: `MAX_FRIENDS`, `LAYOUT_FOR`, dan `ownerOf()` di `assets/js/room-proto.js`.

## File
- Baru: `menu/gabung.php`, `assets/js/gabung.js`, `assets/css/gabung.css`, `assets/js/room-proto.js` (aturan dan protokol bersama), `assets/js/room-host.js` (logika pengundang), `tools/uji-room/` (uji otomatis).
- Diubah: `menu/photobooth.php` (panel undangan + chat, `#v-join` dihapus, skrip baru), `assets/js/photobooth.js` (bagian room lama dihapus, kait ke `RoomHost`), `assets/js/layout.js` (`PAGES.join`), `assets/js/config.js` (opsi PeerJS/TURN), `assets/css/pages.css` (panel + chat pengundang).
- Tidak diubah: backend/API/SQL, halaman lain.

## Cara kerja singkat
PeerJS (WebRTC): pengundang menjadi "server" kecil, tiap teman terhubung langsung ke pengundang (topologi bintang). Server PeerJS hanya mempertemukan perangkat (signaling), **foto tidak diunggah ke server**.
Fase room: `lobby` (tunggu semua masuk) -> `shoot` (jepret bergantian) -> `edit` (hias bersama) -> `done` (teman berhenti, room ditutup). Peserta yang terputus mendapat slot yang sama saat tersambung ulang (kecuali di lobby, slot dilepas). Orang baru tidak bisa masuk setelah sesi dimulai ("Room sudah dimulai") atau bila penuh ("Room penuh"). Kembali ke langkah Tata letak/Template menutup room dan memberi tahu teman.

## Cara mencoba (WAJIB di perangkat asli sebelum rilis)
1. **HP temanmu butuh HTTPS** agar browser mengizinkan kamera (kecuali `localhost`). Untuk uji lokal pakai tunnel HTTPS, mis. `ngrok http 80` atau `cloudflared tunnel --url http://localhost`, dan buka situs lewat alamat tunnel itu **di laptop pengundang juga** supaya QR berisi alamat tunnel (bukan `localhost`). Panel akan memperingatkan bila alamat tidak HTTPS atau masih `localhost`.
2. Pengundang: Photobooth > **Undang teman** > pilih jumlah > **Buat room**. Teman memindai QR, isi nama, izinkan kamera.
3. Setelah semua masuk: **Mulai foto bersama**, lalu **Mulai foto**. Cek giliran (HP teman bergetar dan menghitung mundur saat gilirannya), chat, lalu **Hias** dan **Hasil**.

## Batasan yang perlu kamu tahu
- **Jaringan seluler/kantor tertentu** (NAT ketat) sering gagal tersambung lewat WebRTC tanpa server **TURN**. PeerJS gratis hanya memakai STUN. Untuk andal, isi `window.PEER_OPTS` di `assets/js/config.js` (contoh sudah ada, dikomentari) dengan layanan TURN (mis. Metered, Twilio, coturn sendiri). Jangan simpan kredensial permanen di repo publik.
- Pengundang harus menjaga tab tetap terbuka; bila pengundang menutup halaman, room berakhir.
- Dalam hias bersama, stiker teman memakai emoji bawaan. Stiker unggahan dan geser stiker hanya untuk pengundang.
- Saya menguji logika dengan simulasi (jsdom, PeerJS tiruan, kamera tiruan): lihat `tools/uji-room`. Kamera, WebRTC, dan tampilan visual di HP asli **belum** diuji.
