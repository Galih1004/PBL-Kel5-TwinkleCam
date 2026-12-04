-- =====================================================================
-- TWINKLE CAM — Rev18: Profil, Membership (Bronze→Platinum), dan peran Admin
-- ADITIF: hanya menambah kolom/tabel baru, tidak menghapus data. Aman dijalankan berulang.
-- Cara pakai (pgAdmin / psql): jalankan SETELAH db_twinklecam.sql di database yang sama.
--   psql "$DATABASE_URL" -f sql/rev18_membership.sql
-- =====================================================================

-- 1) Peran pengguna: 'user' (biasa) atau 'admin'. Hanya bisa diubah lewat SQL, tidak ada jalur dari web.
ALTER TABLE pengguna ADD COLUMN IF NOT EXISTS role VARCHAR(10) NOT NULL DEFAULT 'user';
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'ck_pengguna_role') THEN
    ALTER TABLE pengguna ADD CONSTRAINT ck_pengguna_role CHECK (role IN ('user', 'admin'));
  END IF;
END $$;

-- 2) Daftar paket. kuota_album NULL = tanpa batas.
CREATE TABLE IF NOT EXISTS paket_membership (
  kode          VARCHAR(10)  NOT NULL,
  nama          VARCHAR(30)  NOT NULL,
  tingkat       SMALLINT     NOT NULL,
  harga_bulanan INTEGER      NOT NULL DEFAULT 0,
  kuota_album   INTEGER      NULL,
  fitur         JSONB        NOT NULL DEFAULT '[]'::jsonb,
  CONSTRAINT pk_paket_membership PRIMARY KEY (kode),
  CONSTRAINT uq_paket_tingkat UNIQUE (tingkat)
);

INSERT INTO paket_membership (kode, nama, tingkat, harga_bulanan, kuota_album, fitur) VALUES
 ('bronze',   'Bronze',   1,      0,   20, '["Simpan sampai 20 foto di Riwayat Album","Semua bingkai dan filter dasar","Unduh foto dan live photo"]'),
 ('silver',   'Silver',   2,  15000,   60, '["Simpan sampai 60 foto di Riwayat Album","Semua fitur Bronze","Lencana Silver di profil"]'),
 ('gold',     'Gold',     3,  35000,  200, '["Simpan sampai 200 foto di Riwayat Album","Semua fitur Silver","Lencana Gold di profil","Prioritas dukungan"]'),
 ('platinum', 'Platinum', 4,  75000, NULL, '["Album tanpa batas","Semua fitur Gold","Lencana Platinum di profil","Akses awal fitur baru"]')
ON CONFLICT (kode) DO NOTHING;

-- 3) Riwayat langganan. Semua pengguna otomatis Bronze (tanpa baris); baris hanya dibuat untuk paket berbayar.
CREATE TABLE IF NOT EXISTS langganan (
  id_langganan INTEGER GENERATED ALWAYS AS IDENTITY NOT NULL,
  id_pengguna  INTEGER     NOT NULL,
  kode_paket   VARCHAR(10) NOT NULL,
  mulai        TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  berakhir     TIMESTAMP   NULL,
  status       VARCHAR(10) NOT NULL DEFAULT 'aktif',
  CONSTRAINT pk_langganan PRIMARY KEY (id_langganan),
  CONSTRAINT ck_langganan_status CHECK (status IN ('aktif', 'berakhir', 'batal')),
  CONSTRAINT fk_langganan_pengguna FOREIGN KEY (id_pengguna) REFERENCES pengguna (id_pengguna) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_langganan_paket FOREIGN KEY (kode_paket) REFERENCES paket_membership (kode) ON DELETE RESTRICT ON UPDATE CASCADE
);
-- Satu pengguna hanya boleh punya satu langganan aktif pada satu waktu.
CREATE UNIQUE INDEX IF NOT EXISTS uq_langganan_aktif ON langganan (id_pengguna) WHERE status = 'aktif';
CREATE INDEX IF NOT EXISTS ix_langganan_pengguna ON langganan (id_pengguna);
CREATE INDEX IF NOT EXISTS ix_sesi_foto_pengguna ON sesi_foto (id_pengguna);

-- 4) Menjadikan seseorang admin (ganti emailnya, jalankan manual di pgAdmin/psql):
--    UPDATE pengguna SET role = 'admin' WHERE email = 'emailkamu@gmail.com';
