

## Rev18
Profil, membership (Bronze–Platinum) dan panel admin: lihat `CATATAN-REV18.md`. Jalankan `sql/rev18_membership.sql` setelah `db_twinklecam.sql`.

## Verifikasi email (Rev19)

Pendaftaran/login dengan email + password untuk alamat **non-Gmail** wajib verifikasi email lewat tautan yang dikirim ke inbox. Login Google tidak perlu verifikasi (Google sudah memastikan pemilik email).

- Aturan siapa yang wajib verifikasi ada di satu fungsi: `emailPerluVerifikasi()` di `config/db.php`.
- Database yang sudah berisi data: jalankan `sql/rev19_verifikasi_email.sql` (jangan jalankan ulang `db_twinklecam.sql`, diawali DROP TABLE). Pengguna lama otomatis dianggap terverifikasi.
- Pengiriman email memakai Resend (`config/mail.php`). Environment variable yang dibutuhkan:
  - `RESEND_API_KEY` : API key Resend (akses kirim)
  - `MAIL_FROM` : misalnya `TwinkleCam <noreply@domainanda.com>` (domain harus terverifikasi di Resend)
  - `APP_URL` : misalnya `https://domainanda.com` (tanpa garis miring di akhir)
- Tautan verifikasi: `/api/verify-email.php?token=...` (berlaku 24 jam). Kirim ulang: `POST /api/auth` dengan `{"action":"resend","email":"..."}`.
