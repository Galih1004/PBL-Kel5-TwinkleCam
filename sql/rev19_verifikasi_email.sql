-- =====================================================================
-- TWINKLE CAM — Rev19: verifikasi email
-- ADITIF dan AMAN dijalankan berulang (tidak menghapus data).
-- Untuk database yang SUDAH BERISI DATA: jalankan berkas ini saja,
-- JANGAN jalankan ulang db_twinklecam.sql (diawali DROP TABLE).
-- =====================================================================

-- Pengguna yang sudah ada otomatis dianggap terverifikasi (DEFAULT TRUE hanya
-- mengisi baris lama saat kolom pertama kali dibuat), lalu default untuk
-- pengguna baru diubah menjadi FALSE.
ALTER TABLE pengguna ADD COLUMN IF NOT EXISTS email_terverifikasi BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE pengguna ALTER COLUMN email_terverifikasi SET DEFAULT FALSE;

ALTER TABLE pengguna ADD COLUMN IF NOT EXISTS token_verifikasi  VARCHAR(64) NULL;
ALTER TABLE pengguna ADD COLUMN IF NOT EXISTS token_kedaluwarsa TIMESTAMP   NULL;

CREATE INDEX IF NOT EXISTS idx_pengguna_token_verifikasi ON pengguna (token_verifikasi);
