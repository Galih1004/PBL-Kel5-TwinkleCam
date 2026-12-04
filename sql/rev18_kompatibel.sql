-- =====================================================================
-- TWINKLE CAM — Rev18: penyelaras skema (database <-> kode PHP)
-- db_twinklecam.sql (dari ERD) dan api/auth.php, api/album.php (kode web) memakai nama kolom berbeda.
-- Berkas ini menambah kolom yang dipakai kode PHP dan melonggarkan kolom wajib yang tidak diisi web.
-- ADITIF dan aman dijalankan berulang. Jalankan setelah db_twinklecam.sql.
-- =====================================================================

-- pengguna: auth.php menyimpan hash di kolom "password" dan provider 'local' untuk akun email
ALTER TABLE pengguna ADD COLUMN IF NOT EXISTS password VARCHAR(255) NULL;
ALTER TABLE pengguna DROP CONSTRAINT IF EXISTS ck_pengguna_provider;
ALTER TABLE pengguna ADD CONSTRAINT ck_pengguna_provider CHECK (provider IN ('email', 'local', 'google'));

-- sesi_foto: album.php menyimpan layout/filter/created_at dan tidak mengisi id_tata_letak/id_template/id_filter
ALTER TABLE sesi_foto ADD COLUMN IF NOT EXISTS layout VARCHAR(60) NULL;
ALTER TABLE sesi_foto ADD COLUMN IF NOT EXISTS filter VARCHAR(60) NULL;
ALTER TABLE sesi_foto ADD COLUMN IF NOT EXISTS created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE sesi_foto ALTER COLUMN id_tata_letak DROP NOT NULL;
ALTER TABLE sesi_foto ALTER COLUMN id_template DROP NOT NULL;
ALTER TABLE sesi_foto ALTER COLUMN id_filter DROP NOT NULL;

-- hasil_foto: album.php menyimpan alamat berkas di url_foto / url_gif
ALTER TABLE hasil_foto ADD COLUMN IF NOT EXISTS url_foto TEXT NULL;
ALTER TABLE hasil_foto ADD COLUMN IF NOT EXISTS url_gif TEXT NULL;
ALTER TABLE hasil_foto ALTER COLUMN id_format DROP NOT NULL;
ALTER TABLE hasil_foto ALTER COLUMN file_hasil DROP NOT NULL;

-- stiker_terpasang: album.php menyimpan kode_stiker
ALTER TABLE stiker_terpasang ADD COLUMN IF NOT EXISTS kode_stiker VARCHAR(255) NULL;
ALTER TABLE stiker_terpasang ALTER COLUMN id_stiker DROP NOT NULL;
ALTER TABLE stiker_terpasang ALTER COLUMN ukuran DROP NOT NULL;
