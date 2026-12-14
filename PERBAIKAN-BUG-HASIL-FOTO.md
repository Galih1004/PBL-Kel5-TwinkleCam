# Perbaikan bug halaman hasil foto

## Yang diperbaiki

- Pratinjau foto utama sekarang dipasang langsung dari canvas, tidak menunggu proses ekspor PNG selesai.
- Jika render template/dekorasi atau ekspor canvas bermasalah, aplikasi mencoba menampilkan foto asli dalam susunan pemulihan agar hasil jepretan tidak berubah menjadi panel kosong.
- Jika satu foto pada sesi browser rusak, foto lain yang masih bisa dibaca tetap dipulihkan. Preferensi sesi yang tidak valid juga dinormalisasi sebelum render.
- Jika Live Photo/GIF gagal dibuat, kegagalan tersebut ditampilkan sebagai pesan di panel Live Photo dan tidak menghilangkan foto utama.
- Unduh PNG dan simpan album menggunakan canvas yang sama dengan pratinjau yang sedang ditampilkan.
- Validasi langkah hasil memastikan setiap slot berisi objek foto dengan ukuran yang valid.

## Menjalankan project

1. Ekstrak ZIP ke folder project.
2. Jalankan melalui Laragon, atau buka terminal di folder project lalu jalankan:

   ```bash
   php -S localhost:3000 router.php
   ```

3. Buka `http://localhost:3000/menu/photobooth.php`.
4. Salin `.env.example` menjadi `.env`, lalu isi password PostgreSQL dan JWT secret milikmu. File `.env` yang berisi kredensial asli tidak disertakan dalam ZIP.
5. Pastikan PostgreSQL dan database `twinklecam` tersedia. Tidak ada perubahan skema database atau SQL migration pada perbaikan ini.

Kamera browser memerlukan HTTPS atau alamat localhost. Jangan membuka file PHP dengan klik dua kali dari File Explorer.
