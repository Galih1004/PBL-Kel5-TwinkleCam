-- =====================================================================
-- TWINKLE CAM — Rev20: Edit Profil (nama, foto profil, nomor HP)
-- ADITIF dan AMAN dijalankan berulang (tidak menghapus data).
-- =====================================================================

ALTER TABLE pengguna ADD COLUMN IF NOT EXISTS no_hp VARCHAR(25) NULL;
ALTER TABLE pengguna ALTER COLUMN url_foto TYPE TEXT;
