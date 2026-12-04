# Catatan Rev18 — Profil, Membership, dan Admin

## Yang baru
| Fitur | File |
|---|---|
| Halaman **Profil** (khusus login): kartu profil, ringkasan (total foto, foto bulan ini, kapasitas album), tab **Riwayat foto** (koleksi per tata letak bergaya papan + grid, klik untuk melihat/unduh) dan tab **Membership** | `menu/profil.php`, `assets/js/profile.js`, `api/profil.php` |
| **Membership** Bronze → Silver → Gold → Platinum | `sql/rev18_membership.sql` (tabel `paket_membership`, `langganan`) |
| **Admin** (khusus baca): siapa saja pengguna, paket, **jumlah foto** per pengguna (total, bulan ini, terakhir aktif), cari, filter paket, urut "paling sering" | `menu/admin.php`, `assets/js/admin.js`, `api/admin.php` |
| Menu "Profil" muncul setelah login; "Admin" hanya untuk role admin | `assets/js/layout.js` |
| Kuota album sesuai paket (403 bila penuh) | `api/album.php` (POST) |

## Paket
| Paket | Harga/bulan | Kapasitas album |
|---|---|---|
| Bronze (otomatis, semua pengguna) | Gratis | 20 foto |
| Silver | Rp15.000 | 60 foto |
| Gold | Rp35.000 | 200 foto |
| Platinum | Rp75.000 | Tanpa batas |
Harga, kuota, dan daftar fitur ada di tabel `paket_membership` (ubah lewat SQL, tidak perlu mengubah kode).

## Cara memasang
1. Jalankan `sql/rev18_membership.sql` di database yang sama (aman diulang, tidak menghapus data).
2. Jadikan akunmu admin (setelah akun itu pernah login/sign up):
   `UPDATE pengguna SET role = 'admin' WHERE email = 'emailkamu@gmail.com';`
3. Login ulang agar menu Admin muncul (menu juga otomatis muncul setelah membuka halaman Profil).

## Keamanan admin
- Peran dibaca dari **database di setiap request** (bukan dari token/localStorage), jadi tidak bisa dipalsukan dari browser. `role` hanya bisa diubah lewat SQL; tidak ada jalur dari web.
- `menu/admin.php` memeriksa di server (401/403); `api/admin.php` juga memeriksa sendiri.
- API admin hanya mengirim **angka** (jumlah foto), tidak pernah URL atau isi foto. Admin tidak bisa mengubah atau menghapus apa pun.
- Pencarian memakai prepared statement, urutan memakai daftar putih.

## Perlu diketahui
- **Pembayaran belum ada.** Memilih paket langsung aktif 30 hari (mode simulasi, tertulis di halaman). Untuk produksi sambungkan payment gateway (mis. Midtrans/Xendit) dan aktifkan paket dari webhook-nya, bukan dari tombol.
- Paket yang lewat masa berlakunya otomatis dianggap Bronze (dicek saat dibaca). Foto yang sudah tersimpan tidak dihapus; pengguna hanya tidak bisa menambah sampai di bawah kapasitas.
- **Skema database disatukan (rev18.1).** `db_twinklecam.sql` (dari ERD) dan `api/auth.php`/`api/album.php` memakai nama kolom berbeda (`password_hash` vs `password`, provider `'local'`, `layout`, `filter`, `url_foto`, dst.), sehingga Sign Up dan simpan foto gagal di database baru. `sql/rev18_kompatibel.sql` menambah kolom yang dipakai kode PHP dan melonggarkan kolom wajib yang tidak diisi web. Aditif, aman diulang. Tim sebaiknya nanti memilih satu skema final.

## Menghubungkan ke PostgreSQL (cara cepat)
```
php tools/setup_db.php                      # tanya password, buat database + tabel, tulis .env
php -S localhost:8000 router.php            # jalankan web
php tools/setup_db.php --admin=emailmu@gmail.com   # setelah Sign Up, jadikan admin
```
Butuh ekstensi PHP `pdo_pgsql` dan `pgsql` aktif (`php -m`). Menjalankan ulang skrip tidak menghapus data. Password dengan karakter khusus otomatis di-URL-encode di `.env`.
