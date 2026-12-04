# Catatan Rev17 — template seragam & pratinjau template tampil

## Masalah
1. **Template 4x1 punya dua ukuran berbeda.** Empat template (Black Polkadot, Midnight Lavender, Navy Coquette, Yellow Mess) berukuran 354x944 (rasio 3:8), empat lainnya 533x1600 (1:3). Jendela fotonya juga beda (rasio 1,70 vs 1,47). Akibatnya kartu pratinjau beda tinggi, dan foto yang sama terpotong berbeda saat ganti template.
2. **Pratinjau kartu putih.** `buildTemplates()` menunggu gambar latar (`-bg.jpg`) tetapi kartu digambar memakai gambar bingkai (`.webp`) yang belum tentu sudah dimuat. Kartu tergambar putih dengan kotak bernomor, dan tidak pernah digambar ulang.

## Perbaikan
| Bagian | Perubahan |
|---|---|
| 4 template 4x1 lama (`.webp` + `-bg.jpg`) | Dibuat ulang ke ukuran standar **533x1600**. Logo dan pola tidak diregangkan: tepi atas/bawah dan pinggiran memakai skala seragam, hanya celah antar-foto yang melar. 45% atas footer tetap bebas logo (dipakai `nineSlice` untuk tata letak lain). |
| `assets/js/template-images.js` | Satu kelas = satu ukuran dan satu set jendela foto. **2x1: 709x1063 · 3x1: 800x1484 · 4x1: 533x1600.** Jendela dibuat sedikit lebih besar dari lubang (3 px) supaya tidak ada celah putih. Data `ins` template yang dibuat ulang ikut diperbarui. Ditambah pengecekan otomatis (peringatan di Console bila ada template beda ukuran). |
| `assets/js/photobooth.js` | `tplLoad()` baru: kartu menunggu gambar bingkai. Semua gambar template dimuat paralel, lalu kartu digambar bertahap. Placeholder kartu seukuran template. |
| `assets/css/pages.css` | Kartu pratinjau rata dan seragam. |
| `tools/cek_template.py` | Cek sebelum push: `python3 tools/cek_template.py` (butuh `pip install pillow`). |

## Menambah template baru
Buat gambar dengan ukuran standar kelasnya (tabel di atas) dengan lubang foto di posisi yang sama, lalu tambahkan objeknya di `template-images.js` dengan `w`, `h`, `slots` dan `ins` yang sama dengan template sekelasnya. Jalankan `tools/cek_template.py`.

## Yang tidak berubah
Template 2x1 dan 3x1 sudah seukuran. Hanya data jendelanya disamakan (selisih 1 sampai 3 px). Retro Denim Lace mempunyai data slot yang tidak konsisten (tinggi 382 px) sehingga dirapikan.
