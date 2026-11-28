const { pool, verifyToken, saveDataUrl } = require("./_db");

module.exports = async (req, res) => {
    const auth = verifyToken(req);
    if (!auth) return res.status(401).json({ error: "Sesi login habis. Silakan login ulang." });

    if (req.method === "GET") {
        try {
            const { rows } = await pool.query(
                `SELECT s.id_sesi AS id,
                        (EXTRACT(EPOCH FROM h.tanggal) * 1000)::BIGINT AS t,
                        COALESCE(tb.nama, tl.nama) AS lay,
                        h.file_thumbnail AS thumb,
                        h.file_hasil AS photo,
                        (SELECT h2.file_hasil
                         FROM hasil_foto h2
                         JOIN format_hasil f2 ON h2.format_hasilid_format = f2.id_format
                         WHERE h2.sesi_fotoid_sesi = s.id_sesi AND f2.ekstensi = 'gif'
                         LIMIT 1) AS gif
                 FROM hasil_foto h
                 JOIN sesi_foto s ON h.sesi_fotoid_sesi = s.id_sesi
                 JOIN tata_letak tl ON s.tata_letakid_tata_letak = tl.id_tata_letak
                 LEFT JOIN template_bingkai tb ON s.template_bingkaiid_template = tb.id_template
                 JOIN format_hasil fh ON h.format_hasilid_format = fh.id_format
                 WHERE s.penggunaid_pengguna = $1 AND fh.ekstensi = 'png'
                 ORDER BY h.tanggal DESC`,
                [auth.id_pengguna]
            );
            return res.status(200).json(rows);
        } catch (err) {
            return res.status(500).json({ error: err.message });
        }
    }

    if (req.method === "POST") {
        const {
            photoData,
            gifData,
            thumbData,
            durasi_timer = 3,
            mode = "solo",
            caption = "",
            kode_layout = "s4",
            nama_filter = "Asli",
            kode_template = null,
            warna_kustom = null,
            gaya_huruf = "Bricolage Grotesque",
            mode_cermin = 1,
            stiker_bebas = [],
        } = req.body || {};

        const client = await pool.connect();
        try {
            const urlPng = saveDataUrl(photoData, "strip");
            const urlGif = saveDataUrl(gifData, "live");
            const urlThumb = saveDataUrl(thumbData, "thumb") || urlPng;

            await client.query("BEGIN");

            const sesiRes = await client.query(
                `INSERT INTO sesi_foto (
                    durasi_timer, mode, caption, penggunaid_pengguna,
                    filterid_filter, tata_letakid_tata_letak, template_bingkaiid_template,
                    warna_kustom, gaya_huruf, mode_cermin
                 ) VALUES (
                    $1, $2, $3, $4,
                    COALESCE((SELECT id_filter FROM filter WHERE nama = $5 LIMIT 1), 1),
                    COALESCE((SELECT id_tata_letak FROM tata_letak WHERE kode = $6 LIMIT 1), 1),
                    (SELECT id_template FROM template_bingkai WHERE kode = $7 LIMIT 1),
                    $8, $9, $10
                 ) RETURNING id_sesi`,
                [durasi_timer, mode, caption, auth.id_pengguna, nama_filter, kode_layout, kode_template, warna_kustom, gaya_huruf, mode_cermin]
            );
            const idSesi = sesiRes.rows[0].id_sesi;

            await client.query(
                `INSERT INTO hasil_foto (file_hasil, file_thumbnail, sesi_fotoid_sesi, format_hasilid_format)
                 VALUES ($1, $2, $3, (SELECT id_format FROM format_hasil WHERE ekstensi = 'png'))`,
                [urlPng, urlThumb, idSesi]
            );

            if (urlGif) {
                await client.query(
                    `INSERT INTO hasil_foto (file_hasil, file_thumbnail, sesi_fotoid_sesi, format_hasilid_format)
                     VALUES ($1, $2, $3, (SELECT id_format FROM format_hasil WHERE ekstensi = 'gif'))`,
                    [urlGif, urlThumb, idSesi]
                );
            }

            for (const s of stiker_bebas) {
                const customPath = s.img ? saveDataUrl(s.img, "stiker") : null;
                await client.query(
                    `INSERT INTO stiker_terpasang (pos_x, pos_y, ukuran, rotasi, sesi_fotoid_sesi, stikerid_stiker, file_stiker_custom)
                     VALUES ($1, $2, $3, $4, $5, (SELECT id_stiker FROM stiker WHERE konten = $6 LIMIT 1), $7)`,
                    [s.x, s.y, s.s, s.r || 0, idSesi, s.img ? null : s.e, customPath]
                );
            }

            await client.query("COMMIT");
            return res.status(201).json({ id: idSesi });
        } catch (err) {
            await client.query("ROLLBACK");
            return res.status(500).json({ error: err.message });
        } finally {
            client.release();
        }
    }

    if (req.method === "DELETE") {
        try {
            await pool.query(`DELETE FROM sesi_foto WHERE id_sesi = $1 AND penggunaid_pengguna = $2`, [req.query.id, auth.id_pengguna]);
            return res.status(200).json({ ok: true });
        } catch (err) {
            return res.status(500).json({ error: err.message });
        }
    }

    return res.status(405).json({ error: "Method tidak didukung" });
};