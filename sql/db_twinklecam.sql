-- =====================================================================
-- TWINKLE CAM — Database untuk PostgreSQL 12+ (diuji di PostgreSQL)
-- Dibuat dari ERD kelompok 5 dan kode web rev15.
-- Cara pakai (pgAdmin): buat database kosong bernama twinklecam (samakan dengan DATABASE_URL di .env), buka Query Tool pada database itu,
-- lalu jalankan seluruh berkas ini. Aman dijalankan ulang (tabel lama dihapus lebih dulu).
-- =====================================================================

DROP TABLE IF EXISTS langganan, paket_membership, ruang_bersama, hasil_foto, format_hasil, stiker_terpasang, foto, sesi_foto, stiker, filter, slot_foto, template_bingkai, tata_letak, ukuran_bingkai, pengguna CASCADE;

CREATE TABLE pengguna (
  id_pengguna INTEGER GENERATED ALWAYS AS IDENTITY NOT NULL,
  nama VARCHAR(80) NOT NULL,
  email VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NULL,
  url_foto TEXT NULL,
  no_hp VARCHAR(25) NULL,
  provider VARCHAR(10) NOT NULL,
  dibuat_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_pengguna PRIMARY KEY (id_pengguna),
  CONSTRAINT uq_pengguna_email UNIQUE (email),
  CONSTRAINT ck_pengguna_provider CHECK (provider IN ('email', 'google'))
);

CREATE TABLE ukuran_bingkai (
  id_ukuran SMALLINT GENERATED ALWAYS AS IDENTITY NOT NULL,
  kode VARCHAR(5) NOT NULL,
  jumlah_baris SMALLINT NOT NULL,
  jumlah_kolom SMALLINT NOT NULL,
  jumlah_foto SMALLINT NOT NULL,
  CONSTRAINT pk_ukuran_bingkai PRIMARY KEY (id_ukuran),
  CONSTRAINT uq_ukuran_bingkai_kode UNIQUE (kode)
);

CREATE TABLE tata_letak (
  id_tata_letak SMALLINT GENERATED ALWAYS AS IDENTITY NOT NULL,
  id_ukuran SMALLINT NOT NULL,
  kode VARCHAR(5) NOT NULL,
  nama VARCHAR(40) NOT NULL,
  CONSTRAINT pk_tata_letak PRIMARY KEY (id_tata_letak),
  CONSTRAINT uq_tata_letak_kode UNIQUE (kode),
  CONSTRAINT fk_tata_letak_id_ukuran FOREIGN KEY (id_ukuran) REFERENCES ukuran_bingkai (id_ukuran) ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE template_bingkai (
  id_template SMALLINT GENERATED ALWAYS AS IDENTITY NOT NULL,
  id_ukuran SMALLINT NULL,
  kode VARCHAR(60) NOT NULL,
  nama VARCHAR(60) NOT NULL,
  jenis VARCHAR(10) NOT NULL,
  kategori VARCHAR(30) NULL,
  warna_latar CHAR(7) NOT NULL,
  warna_pola CHAR(7) NULL,
  pola VARCHAR(20) NULL,
  warna_teks CHAR(7) NOT NULL,
  file_bingkai VARCHAR(150) NULL,
  file_latar VARCHAR(150) NULL,
  lebar_gambar SMALLINT NULL,
  tinggi_gambar SMALLINT NULL,
  inset JSONB NULL,
  CONSTRAINT pk_template_bingkai PRIMARY KEY (id_template),
  CONSTRAINT uq_template_bingkai_kode UNIQUE (kode),
  CONSTRAINT ck_template_bingkai_jenis CHECK (jenis IN ('polos', 'gambar')),
  CONSTRAINT fk_template_bingkai_id_ukuran FOREIGN KEY (id_ukuran) REFERENCES ukuran_bingkai (id_ukuran) ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE slot_foto (
  id_slot INTEGER GENERATED ALWAYS AS IDENTITY NOT NULL,
  id_template SMALLINT NOT NULL,
  urutan SMALLINT NOT NULL,
  pos_x NUMERIC(5,4) NOT NULL,
  pos_y NUMERIC(5,4) NOT NULL,
  lebar NUMERIC(5,4) NOT NULL,
  tinggi NUMERIC(5,4) NOT NULL,
  CONSTRAINT pk_slot_foto PRIMARY KEY (id_slot),
  CONSTRAINT uq_slot UNIQUE (id_template, urutan),
  CONSTRAINT fk_slot_foto_id_template FOREIGN KEY (id_template) REFERENCES template_bingkai (id_template) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE filter (
  id_filter SMALLINT GENERATED ALWAYS AS IDENTITY NOT NULL,
  nama VARCHAR(40) NOT NULL,
  css_filter VARCHAR(200) NOT NULL,
  CONSTRAINT pk_filter PRIMARY KEY (id_filter),
  CONSTRAINT uq_filter_nama UNIQUE (nama)
);

CREATE TABLE stiker (
  id_stiker SMALLINT GENERATED ALWAYS AS IDENTITY NOT NULL,
  jenis VARCHAR(10) NOT NULL,
  konten VARCHAR(255) NOT NULL,
  CONSTRAINT pk_stiker PRIMARY KEY (id_stiker),
  CONSTRAINT ck_stiker_jenis CHECK (jenis IN ('emoji', 'unggahan'))
);

CREATE TABLE sesi_foto (
  id_sesi INTEGER GENERATED ALWAYS AS IDENTITY NOT NULL,
  id_pengguna INTEGER NULL,
  id_tata_letak SMALLINT NOT NULL,
  id_template SMALLINT NOT NULL,
  id_filter SMALLINT NOT NULL,
  mode VARCHAR(10) NOT NULL DEFAULT 'solo',
  durasi_timer SMALLINT NOT NULL DEFAULT 3,
  pakai_susunan_asli BOOLEAN NOT NULL DEFAULT FALSE,
  caption VARCHAR(100) NULL,
  waktu_mulai TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_sesi_foto PRIMARY KEY (id_sesi),
  CONSTRAINT ck_timer CHECK (durasi_timer IN (3,5)),
  CONSTRAINT ck_sesi_foto_mode CHECK (mode IN ('solo', 'bersama')),
  CONSTRAINT fk_sesi_foto_id_pengguna FOREIGN KEY (id_pengguna) REFERENCES pengguna (id_pengguna) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_sesi_foto_id_tata_letak FOREIGN KEY (id_tata_letak) REFERENCES tata_letak (id_tata_letak) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_sesi_foto_id_template FOREIGN KEY (id_template) REFERENCES template_bingkai (id_template) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_sesi_foto_id_filter FOREIGN KEY (id_filter) REFERENCES filter (id_filter) ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE foto (
  id_foto INTEGER GENERATED ALWAYS AS IDENTITY NOT NULL,
  id_sesi INTEGER NOT NULL,
  urutan SMALLINT NOT NULL,
  file_foto VARCHAR(255) NOT NULL,
  file_klip VARCHAR(255) NULL,
  pengambil VARCHAR(10) NOT NULL DEFAULT 'host',
  waktu_ambil TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_foto PRIMARY KEY (id_foto),
  CONSTRAINT uq_foto UNIQUE (id_sesi, urutan),
  CONSTRAINT ck_foto_pengambil CHECK (pengambil IN ('host', 'teman')),
  CONSTRAINT fk_foto_id_sesi FOREIGN KEY (id_sesi) REFERENCES sesi_foto (id_sesi) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE stiker_terpasang (
  id_pasang INTEGER GENERATED ALWAYS AS IDENTITY NOT NULL,
  id_sesi INTEGER NOT NULL,
  id_stiker SMALLINT NOT NULL,
  pos_x NUMERIC(8,2) NOT NULL,
  pos_y NUMERIC(8,2) NOT NULL,
  ukuran NUMERIC(6,2) NOT NULL,
  rotasi NUMERIC(6,2) NOT NULL DEFAULT 0,
  CONSTRAINT pk_stiker_terpasang PRIMARY KEY (id_pasang),
  CONSTRAINT fk_stiker_terpasang_id_sesi FOREIGN KEY (id_sesi) REFERENCES sesi_foto (id_sesi) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_stiker_terpasang_id_stiker FOREIGN KEY (id_stiker) REFERENCES stiker (id_stiker) ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE format_hasil (
  id_format SMALLINT GENERATED ALWAYS AS IDENTITY NOT NULL,
  nama VARCHAR(30) NOT NULL,
  ekstensi VARCHAR(5) NOT NULL,
  mime VARCHAR(30) NOT NULL,
  CONSTRAINT pk_format_hasil PRIMARY KEY (id_format),
  CONSTRAINT uq_format_hasil_ekstensi UNIQUE (ekstensi)
);

CREATE TABLE hasil_foto (
  id_hasil INTEGER GENERATED ALWAYS AS IDENTITY NOT NULL,
  id_sesi INTEGER NOT NULL,
  id_format SMALLINT NOT NULL,
  file_hasil VARCHAR(255) NOT NULL,
  file_thumbnail VARCHAR(255) NULL,
  tanggal TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_hasil_foto PRIMARY KEY (id_hasil),
  CONSTRAINT uq_hasil UNIQUE (id_sesi, id_format),
  CONSTRAINT fk_hasil_foto_id_sesi FOREIGN KEY (id_sesi) REFERENCES sesi_foto (id_sesi) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_hasil_foto_id_format FOREIGN KEY (id_format) REFERENCES format_hasil (id_format) ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE ruang_bersama (
  id_room INTEGER GENERATED ALWAYS AS IDENTITY NOT NULL,
  id_sesi INTEGER NOT NULL,
  kode_room VARCHAR(40) NOT NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'menunggu',
  dibuat_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_ruang_bersama PRIMARY KEY (id_room),
  CONSTRAINT uq_ruang_bersama_kode_room UNIQUE (kode_room),
  CONSTRAINT uq_room_sesi UNIQUE (id_sesi),
  CONSTRAINT ck_ruang_bersama_status CHECK (status IN ('menunggu', 'terhubung', 'selesai')),
  CONSTRAINT fk_ruang_bersama_id_sesi FOREIGN KEY (id_sesi) REFERENCES sesi_foto (id_sesi) ON DELETE CASCADE ON UPDATE CASCADE
);

-- Indeks pada kolom FK (PostgreSQL tidak membuatnya otomatis) agar join dan penghapusan cepat
CREATE INDEX idx_tata_letak_id_ukuran ON tata_letak (id_ukuran);
CREATE INDEX idx_template_bingkai_id_ukuran ON template_bingkai (id_ukuran);
CREATE INDEX idx_sesi_foto_id_pengguna ON sesi_foto (id_pengguna);
CREATE INDEX idx_sesi_foto_id_tata_letak ON sesi_foto (id_tata_letak);
CREATE INDEX idx_sesi_foto_id_template ON sesi_foto (id_template);
CREATE INDEX idx_sesi_foto_id_filter ON sesi_foto (id_filter);
CREATE INDEX idx_stiker_terpasang_id_sesi ON stiker_terpasang (id_sesi);
CREATE INDEX idx_stiker_terpasang_id_stiker ON stiker_terpasang (id_stiker);
CREATE INDEX idx_hasil_foto_id_format ON hasil_foto (id_format);

-- ---------------------------- DATA AWAL ----------------------------
-- ukuran_bingkai (kode = baris x kolom, sama dengan TSIZE di template-images.js)
INSERT INTO ukuran_bingkai (kode, jumlah_baris, jumlah_kolom, jumlah_foto) VALUES
  ('1x1', 1, 1, 1),
  ('2x1', 2, 1, 2),
  ('3x1', 3, 1, 3),
  ('4x1', 4, 1, 4),
  ('2x2', 2, 2, 4),
  ('3x2', 3, 2, 6),
  ('4x2', 4, 2, 8);

-- tata_letak (kunci sama dengan LAY di photobooth.js; ukuran sama dengan TSIZE)
INSERT INTO tata_letak (id_ukuran, kode, nama) VALUES
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='2x1'), 's2', 'Strip 2'),
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='3x1'), 's3', 'Strip 3'),
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='4x1'), 's4', 'Strip 4'),
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='2x2'), 'g4', 'Kotak 2×2'),
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='2x2'), 'l4', 'Life4Cuts'),
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='3x2'), 'd3', '3×2'),
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='4x2'), 'd4', '4×2'),
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='1x1'), 'p1', 'Polaroid 1 foto'),
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='2x1'), 'p2', 'Polaroid 2 foto');

-- format_hasil (rev14+: hanya Foto dan Live photo; rev15: foto disimpan sebagai JPEG)
INSERT INTO format_hasil (nama, ekstensi, mime) VALUES
  ('Foto (JPEG)', 'jpg', 'image/jpeg'),
  ('Live photo (GIF)', 'gif', 'image/gif');

-- filter (dari const FI di photobooth.js)
INSERT INTO filter (nama, css_filter) VALUES
  ('Asli', 'none'),
  ('Y2K glow', 'brightness(1.1) contrast(1.05) saturate(1.6) hue-rotate(-8deg)'),
  ('Korea soft', 'brightness(1.12) contrast(.92) saturate(1.1) sepia(.08)'),
  ('Clean girl', 'brightness(1.1) contrast(1.05) saturate(.85)'),
  ('Sinema', 'contrast(1.25) saturate(1.1) sepia(.15) brightness(.95)'),
  ('Polaroid', 'sepia(.2) contrast(.95) brightness(1.1) saturate(1.3)'),
  ('Film 90an', 'sepia(.35) contrast(1.1) saturate(1.1) hue-rotate(-15deg) brightness(1.05)'),
  ('Golden hour', 'sepia(.3) saturate(1.6) brightness(1.05) hue-rotate(-8deg)'),
  ('Neon', 'hue-rotate(-30deg) saturate(2) contrast(1.15)'),
  ('Dreamy', 'brightness(1.15) saturate(1.4) blur(.7px)'),
  ('Mono', 'grayscale(1) contrast(1.15)'),
  ('Pop', 'contrast(1.3) saturate(1.8)');

-- stiker emoji bawaan (51 emoji dari EMO dan ST). Stiker unggahan pengguna memakai jenis 'unggahan'.
INSERT INTO stiker (jenis, konten) VALUES
  ('emoji', '🦋'),
  ('emoji', '💿'),
  ('emoji', '⭐'),
  ('emoji', '🪩'),
  ('emoji', '🎀'),
  ('emoji', '🤍'),
  ('emoji', '🩰'),
  ('emoji', '🌷'),
  ('emoji', '🧋'),
  ('emoji', '🍰'),
  ('emoji', '🍡'),
  ('emoji', '🍓'),
  ('emoji', '🍒'),
  ('emoji', '🍵'),
  ('emoji', '🌿'),
  ('emoji', '🐸'),
  ('emoji', '💜'),
  ('emoji', '🎤'),
  ('emoji', '✨'),
  ('emoji', '👽'),
  ('emoji', '🛸'),
  ('emoji', '💫'),
  ('emoji', '🌙'),
  ('emoji', '🧸'),
  ('emoji', '🐰'),
  ('emoji', '🐱'),
  ('emoji', '🐻'),
  ('emoji', '🦄'),
  ('emoji', '🌸'),
  ('emoji', '🌻'),
  ('emoji', '👑'),
  ('emoji', '💎'),
  ('emoji', '💖'),
  ('emoji', '🔥'),
  ('emoji', '😎'),
  ('emoji', '🥹'),
  ('emoji', '🫶'),
  ('emoji', '💌'),
  ('emoji', '💋'),
  ('emoji', '🌈'),
  ('emoji', '☁️'),
  ('emoji', '⚡'),
  ('emoji', '🫧'),
  ('emoji', '🕶️'),
  ('emoji', '🎧'),
  ('emoji', '📸'),
  ('emoji', '🥂'),
  ('emoji', '🍀'),
  ('emoji', '🪐'),
  ('emoji', '😂'),
  ('emoji', '🍙');

-- template_bingkai: 18 bingkai polos (frames-data.js). id_ukuran NULL = berlaku untuk ukuran polos 1x1, 2x2, 3x2, 4x2
INSERT INTO template_bingkai (id_ukuran, kode, nama, jenis, warna_latar, warna_pola, pola, warna_teks) VALUES
  (NULL, 'f-permen', 'Permen', 'polos', '#ffb3d6', '#ffffff', 'dots', '#2d1b69'),
  (NULL, 'f-koran', 'Koran', 'polos', '#e8e0cc', '#8a8272', 'news', '#1e1a14'),
  (NULL, 'f-buku-tulis', 'Buku tulis', 'polos', '#fffdf2', '#7ab8ff', 'notes', '#2d1b69'),
  (NULL, 'f-film', 'Film', 'polos', '#15121c', '#f5f0e1', 'film', '#f5f0e1'),
  (NULL, 'f-holo', 'Holo', 'polos', '#d9c8ff', '#fff', 'holo', '#2d1b69'),
  (NULL, 'f-langit-bintang', 'Langit bintang', 'polos', '#241a5e', '#ffe14d', 'sky', '#fff8d6'),
  (NULL, 'f-pelangi', 'Pelangi', 'polos', '#fff', NULL, 'rainbow', '#2d1b69'),
  (NULL, 'f-mentega', 'Mentega', 'polos', '#ffe27a', '#ffc21a', 'stripes', '#2d1b69'),
  (NULL, 'f-mint', 'Mint', 'polos', '#9debd2', '#ffffff', 'stars', '#2d1b69'),
  (NULL, 'f-anggur', 'Anggur', 'polos', '#b9a6ff', '#ffffff', 'hearts', '#2d1b69'),
  (NULL, 'f-piknik', 'Piknik', 'polos', '#ffffff', '#ff9cc0', 'checker', '#2d1b69'),
  (NULL, 'f-polaroid', 'Polaroid', 'polos', '#fbf7ee', NULL, 'none', '#2d1b69'),
  (NULL, 'f-denim', 'Denim', 'polos', '#4a6fa5', NULL, 'denim', '#fff8e0'),
  (NULL, 'f-surat-jadul', 'Surat jadul', 'polos', '#f1e6c8', NULL, 'mail', '#4a3b22'),
  (NULL, 'f-heartline', 'Heartline', 'polos', '#ffd1e3', NULL, 'heart', '#b0143f'),
  (NULL, 'f-ulang-tahun', 'Ulang tahun', 'polos', '#fff6d6', NULL, 'party', '#2d1b69'),
  (NULL, 'f-lebaran', 'Lebaran', 'polos', '#0f5c3a', NULL, 'raya', '#ffe9a8'),
  (NULL, 'f-natal', 'Natal', 'polos', '#c62839', NULL, 'xmas', '#ffffff');

-- template_bingkai: 16 template gambar (template-images.js). kode = 'ti-' + id, sama dengan id bingkai di photobooth.js
INSERT INTO template_bingkai (id_ukuran, kode, nama, jenis, kategori, warna_latar, warna_pola, warna_teks, file_bingkai, file_latar, lebar_gambar, tinggi_gambar, inset) VALUES
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='2x1'), 'ti-coastal-sardines-2x1', 'Coastal Sardines', 'gambar', 'standar', '#798ca8', '#6b809b', '#ffffff', 'coastal-sardines-2x1.webp', 'coastal-sardines-2x1-bg.jpg', 709, 1063, '[0.0752, 0.1075, 0.0752, 0.1475]'::jsonb),
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='2x1'), 'ti-edgy-doodle-stars-2x1', 'Edgy Doodle Stars', 'gambar', 'standar', '#28221e', '#46413b', '#ffffff', 'edgy-doodle-stars-2x1.webp', 'edgy-doodle-stars-2x1-bg.jpg', 709, 1063, '[0.0752, 0.1075, 0.0752, 0.1475]'::jsonb),
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='2x1'), 'ti-minimalist-checkered-2x1', 'Minimalist Checkered', 'gambar', 'standar', '#2a5337', '#345c40', '#ffffff', 'minimalist-checkered-2x1.webp', 'minimalist-checkered-2x1-bg.jpg', 709, 1063, '[0.0752, 0.1075, 0.0752, 0.1475]'::jsonb),
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='3x1'), 'ti-90s-scrapbook-3x1', '90s Scrapbook', 'gambar', 'standar', '#ab8e78', '#b2abae', '#1c1433', '90s-scrapbook-3x1.webp', '90s-scrapbook-3x1-bg.jpg', 800, 1484, '[0.0791, 0.085, 0.079, 0.085]'::jsonb),
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='3x1'), 'ti-cottagecore-picnic-3x1', 'Cottagecore Picnic', 'gambar', 'standar', '#687642', '#7a884b', '#ffffff', 'cottagecore-picnic-3x1.webp', 'cottagecore-picnic-3x1-bg.jpg', 800, 1484, '[0.0791, 0.085, 0.079, 0.085]'::jsonb),
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='3x1'), 'ti-midnight-lace-3x1', 'Midnight Lace', 'gambar', 'standar', '#2d3148', '#343649', '#ffffff', 'midnight-lace-3x1.webp', 'midnight-lace-3x1-bg.jpg', 800, 1484, '[0.0791, 0.085, 0.079, 0.085]'::jsonb),
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='3x1'), 'ti-pastel-dreamland-3x1', 'Pastel Dreamland', 'gambar', 'standar', '#e0dbc1', '#e3dba1', '#1c1433', 'pastel-dreamland-3x1.webp', 'pastel-dreamland-3x1-bg.jpg', 800, 1484, '[0.0791, 0.085, 0.079, 0.085]'::jsonb),
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='3x1'), 'ti-retro-denim-lace-3x1', 'Retro Denim Lace', 'gambar', 'standar', '#642b2a', '#693434', '#ffffff', 'retro-denim-lace-3x1.webp', 'retro-denim-lace-3x1-bg.jpg', 800, 1484, '[0.0791, 0.085, 0.079, 0.085]'::jsonb),
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='4x1'), 'ti-black-polkadot-4x1', 'Black Polkadot', 'gambar', 'standar', '#e1dbd8', '#c4c1b9', '#1c1433', 'black-polkadot-4x1.webp', 'black-polkadot-4x1-bg.jpg', 354, 944, '[0.0533, 0.0375, 0.0534, 0.1275]'::jsonb),
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='4x1'), 'ti-blackwith-stars-4x1', 'Black with Stars', 'gambar', 'standar', '#2e2e31', '#3c3839', '#ffffff', 'blackwith-stars-4x1.webp', 'blackwith-stars-4x1-bg.jpg', 533, 1600, '[0.0526, 0.035, 0.0527, 0.0925]'::jsonb),
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='4x1'), 'ti-blue-chess-4x1', 'Blue Chess', 'gambar', 'standar', '#96b2be', '#96b2bc', '#1c1433', 'blue-chess-4x1.webp', 'blue-chess-4x1-bg.jpg', 533, 1600, '[0.0451, 0.0325, 0.0526, 0.0925]'::jsonb),
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='4x1'), 'ti-brown-leaves-4x1', 'Brown Leaves', 'gambar', 'standar', '#3e2624', '#432826', '#ffffff', 'brown-leaves-4x1.webp', 'brown-leaves-4x1-bg.jpg', 533, 1600, '[0.0451, 0.0325, 0.0451, 0.0925]'::jsonb),
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='4x1'), 'ti-midnight-lavender-4x1', 'Midnight Lavender', 'gambar', 'standar', '#34204e', '#352645', '#ffffff', 'midnight-lavender-4x1.webp', 'midnight-lavender-4x1-bg.jpg', 354, 944, '[0.0533, 0.0375, 0.0534, 0.1275]'::jsonb),
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='4x1'), 'ti-navy-coquette-4x1', 'Navy Coquette', 'gambar', 'standar', '#343a55', '#3c4456', '#ffffff', 'navy-coquette-4x1.webp', 'navy-coquette-4x1-bg.jpg', 354, 944, '[0.0533, 0.0375, 0.0534, 0.1275]'::jsonb),
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='4x1'), 'ti-sweat-pinkand-yellow-4x1', 'Sweat Pink and Yellow', 'gambar', 'standar', '#e5c7ac', '#eac7b2', '#1c1433', 'sweat-pinkand-yellow-4x1.webp', 'sweat-pinkand-yellow-4x1-bg.jpg', 533, 1600, '[0.0451, 0.0325, 0.0451, 0.0925]'::jsonb),
  ((SELECT id_ukuran FROM ukuran_bingkai WHERE kode='4x1'), 'ti-yellowmess-4x1', 'Yellow Mess', 'gambar', 'standar', '#f9e489', '#ebd777', '#1c1433', 'yellowmess-4x1.webp', 'yellowmess-4x1-bg.jpg', 354, 944, '[0.0533, 0.0375, 0.0534, 0.1275]'::jsonb);

-- slot_foto: jendela foto tiap template gambar (pecahan 0-1 terhadap ukuran gambar)
INSERT INTO slot_foto (id_template, urutan, pos_x, pos_y, lebar, tinggi) VALUES
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-coastal-sardines-2x1'), 1, 0.0752, 0.1075, 0.8496, 0.35),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-coastal-sardines-2x1'), 2, 0.0789, 0.5, 0.8383, 0.3525),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-edgy-doodle-stars-2x1'), 1, 0.0752, 0.1075, 0.8496, 0.3525),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-edgy-doodle-stars-2x1'), 2, 0.0752, 0.5, 0.8496, 0.3525),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-minimalist-checkered-2x1'), 1, 0.0752, 0.1075, 0.8496, 0.3525),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-minimalist-checkered-2x1'), 2, 0.0752, 0.5, 0.8496, 0.3525),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-90s-scrapbook-3x1'), 1, 0.0791, 0.085, 0.8419, 0.25),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-90s-scrapbook-3x1'), 2, 0.0791, 0.375, 0.8419, 0.25),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-90s-scrapbook-3x1'), 3, 0.0791, 0.665, 0.8419, 0.25),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-cottagecore-picnic-3x1'), 1, 0.0791, 0.085, 0.8419, 0.25),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-cottagecore-picnic-3x1'), 2, 0.0791, 0.375, 0.8419, 0.25),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-cottagecore-picnic-3x1'), 3, 0.0791, 0.665, 0.8419, 0.25),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-midnight-lace-3x1'), 1, 0.0791, 0.085, 0.8419, 0.25),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-midnight-lace-3x1'), 2, 0.0791, 0.375, 0.8419, 0.25),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-midnight-lace-3x1'), 3, 0.0791, 0.665, 0.8419, 0.25),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-pastel-dreamland-3x1'), 1, 0.0791, 0.085, 0.8419, 0.25),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-pastel-dreamland-3x1'), 2, 0.0791, 0.375, 0.8419, 0.25),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-pastel-dreamland-3x1'), 3, 0.0791, 0.665, 0.8419, 0.25),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-retro-denim-lace-3x1'), 1, 0.0791, 0.085, 0.8419, 0.2575),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-retro-denim-lace-3x1'), 2, 0.0791, 0.375, 0.8419, 0.25),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-retro-denim-lace-3x1'), 3, 0.0791, 0.6625, 0.8419, 0.2525),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-black-polkadot-4x1'), 1, 0.0533, 0.0375, 0.8933, 0.1975),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-black-polkadot-4x1'), 2, 0.0533, 0.25, 0.8933, 0.195),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-black-polkadot-4x1'), 3, 0.0533, 0.4625, 0.8933, 0.1975),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-black-polkadot-4x1'), 4, 0.0533, 0.675, 0.8933, 0.1975),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-blackwith-stars-4x1'), 1, 0.0526, 0.035, 0.8947, 0.2025),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-blackwith-stars-4x1'), 2, 0.0526, 0.2575, 0.8947, 0.2025),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-blackwith-stars-4x1'), 3, 0.0526, 0.48, 0.8947, 0.205),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-blackwith-stars-4x1'), 4, 0.0526, 0.7025, 0.8947, 0.205),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-blue-chess-4x1'), 1, 0.0451, 0.0325, 0.9023, 0.205),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-blue-chess-4x1'), 2, 0.0451, 0.255, 0.9023, 0.2075),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-blue-chess-4x1'), 3, 0.0451, 0.48, 0.9023, 0.205),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-blue-chess-4x1'), 4, 0.0451, 0.7025, 0.9023, 0.205),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-brown-leaves-4x1'), 1, 0.0451, 0.0325, 0.9098, 0.2075),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-brown-leaves-4x1'), 2, 0.0451, 0.255, 0.9098, 0.2075),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-brown-leaves-4x1'), 3, 0.0451, 0.48, 0.9098, 0.205),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-brown-leaves-4x1'), 4, 0.0451, 0.7025, 0.9098, 0.205),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-midnight-lavender-4x1'), 1, 0.0533, 0.0375, 0.8933, 0.1975),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-midnight-lavender-4x1'), 2, 0.0533, 0.25, 0.8933, 0.195),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-midnight-lavender-4x1'), 3, 0.0533, 0.4625, 0.8933, 0.1975),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-midnight-lavender-4x1'), 4, 0.0533, 0.675, 0.8933, 0.1975),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-navy-coquette-4x1'), 1, 0.0533, 0.0375, 0.8933, 0.195),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-navy-coquette-4x1'), 2, 0.0533, 0.25, 0.8933, 0.195),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-navy-coquette-4x1'), 3, 0.0533, 0.4625, 0.8933, 0.195),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-navy-coquette-4x1'), 4, 0.0533, 0.675, 0.8933, 0.1975),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-sweat-pinkand-yellow-4x1'), 1, 0.0451, 0.0325, 0.9098, 0.2075),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-sweat-pinkand-yellow-4x1'), 2, 0.0451, 0.255, 0.9098, 0.2075),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-sweat-pinkand-yellow-4x1'), 3, 0.0451, 0.4775, 0.9098, 0.2075),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-sweat-pinkand-yellow-4x1'), 4, 0.0451, 0.7025, 0.9098, 0.205),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-yellowmess-4x1'), 1, 0.0533, 0.0375, 0.8933, 0.1975),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-yellowmess-4x1'), 2, 0.0533, 0.25, 0.8933, 0.195),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-yellowmess-4x1'), 3, 0.0533, 0.4625, 0.8933, 0.1975),
  ((SELECT id_template FROM template_bingkai WHERE kode='ti-yellowmess-4x1'), 4, 0.0533, 0.675, 0.8933, 0.1975);

-- Catatan: 5 template favorit dari TC.TEMPLATES (layout.js) belum diisi; tambahkan sebagai jenis 'polos' atau 'gambar' bila ingin dimasukkan.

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

-- sesi_foto: penanda sembunyi otomatis setelah 2 minggu (14 hari)
ALTER TABLE sesi_foto ADD COLUMN IF NOT EXISTS disembunyikan BOOLEAN NOT NULL DEFAULT FALSE;
CREATE INDEX IF NOT EXISTS idx_sesi_foto_waktu_mulai ON sesi_foto (waktu_mulai);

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
    UPDATE pengguna SET role = 'admin' WHERE email = 'mochgalihputrapratama@gmail.com';
	UPDATE pengguna SET role = 'admin' WHERE email = 'syifaramadhani247@gmail.com';
	UPDATE pengguna SET role = 'admin' WHERE email = 'agawansastra@gmail.com';
	UPDATE pengguna SET role = 'admin' WHERE email = 'dewiayusyandra@gmail.com';
	UPDATE pengguna SET role = 'admin' WHERE email = 'royandanarsdw@gmail.com';

	

-- =====================================================================
-- Migrasi revisi dosen: relasi slot_foto -> foto dan ruang_bersama -> foto
-- Jalankan SEKALI pada database yang sudah berjalan (db_twinklecam).
-- Aman diulang: kolom dan index memakai IF NOT EXISTS, FK dicek dulu.
-- =====================================================================

BEGIN;

-- 1) Dua kolom baru di tabel foto (boleh kosong supaya foto lama dan
--    foto mode solo tetap valid)
ALTER TABLE public.foto ADD COLUMN IF NOT EXISTS id_slot integer;
ALTER TABLE public.foto ADD COLUMN IF NOT EXISTS id_room integer;

-- 2) Foreign key
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_foto_id_slot') THEN
    ALTER TABLE ONLY public.foto
      ADD CONSTRAINT fk_foto_id_slot FOREIGN KEY (id_slot)
      REFERENCES public.slot_foto (id_slot) ON UPDATE CASCADE ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_foto_id_room') THEN
    ALTER TABLE ONLY public.foto
      ADD CONSTRAINT fk_foto_id_room FOREIGN KEY (id_room)
      REFERENCES public.ruang_bersama (id_room) ON UPDATE CASCADE ON DELETE SET NULL;
  END IF;
END $$;

-- 3) Index untuk mempercepat join
CREATE INDEX IF NOT EXISTS idx_foto_id_slot ON public.foto USING btree (id_slot);
CREATE INDEX IF NOT EXISTS idx_foto_id_room ON public.foto USING btree (id_room);

COMMIT;

CREATE TABLE IF NOT EXISTS pembayaran (
  id_pembayaran  INTEGER GENERATED ALWAYS AS IDENTITY NOT NULL,
  id_pengguna    INTEGER      NOT NULL,
  kode_paket     VARCHAR(10)  NOT NULL,
  order_id       VARCHAR(64)  NOT NULL,
  jumlah         INTEGER      NOT NULL CHECK (jumlah > 0),
  metode         VARCHAR(10)  NOT NULL DEFAULT 'qris',
  status         VARCHAR(10)  NOT NULL DEFAULT 'pending',
  qr_string      TEXT         NULL,
  qr_url         TEXT         NULL,
  transaction_id VARCHAR(64)  NULL,
  kedaluwarsa    TIMESTAMP    NULL,
  dibuat         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  dibayar        TIMESTAMP    NULL,
  CONSTRAINT pk_pembayaran PRIMARY KEY (id_pembayaran),
  CONSTRAINT uq_pembayaran_order UNIQUE (order_id),
  CONSTRAINT ck_pembayaran_status CHECK (status IN ('pending', 'paid', 'expired', 'gagal', 'batal')),
  CONSTRAINT fk_pembayaran_pengguna FOREIGN KEY (id_pengguna) REFERENCES pengguna (id_pengguna) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_pembayaran_paket FOREIGN KEY (kode_paket) REFERENCES paket_membership (kode) ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS ix_pembayaran_pengguna ON pembayaran (id_pengguna, status);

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

-- =====================================================================
-- TWINKLE CAM — Rev20: Edit Profil (nama, foto profil, nomor HP)
-- ADITIF dan AMAN dijalankan berulang (tidak menghapus data).
-- =====================================================================

ALTER TABLE pengguna ADD COLUMN IF NOT EXISTS no_hp VARCHAR(25) NULL;
ALTER TABLE pengguna ALTER COLUMN url_foto TYPE TEXT;


