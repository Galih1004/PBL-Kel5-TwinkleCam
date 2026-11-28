const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("./_db");

module.exports = async (req, res) => {
    if (req.method !== "POST") return res.status(405).json({ error: "Gunakan POST" });

    const { action, name, email, password } = req.body || {};
    const cleanEmail = String(email || "").trim().toLowerCase();

    try {
        if (action === "signup") {
            const hash = await bcrypt.hash(password, 10);
            const { rows } = await pool.query(
                `INSERT INTO pengguna (nama, email, password_hash, provider)
                 VALUES ($1, $2, $3, 'email')
                 RETURNING id_pengguna, nama, email, url_foto, provider`,
                [String(name).trim(), cleanEmail, hash]
            );
            const user = rows[0];
            const token = jwt.sign({ id_pengguna: user.id_pengguna, email: user.email }, process.env.JWT_SECRET, { expiresIn: "7d" });
            return res.status(201).json({ user, token });
        }

        const { rows } = await pool.query(`SELECT * FROM pengguna WHERE email = $1`, [cleanEmail]);
        const user = rows[0];
        if (!user || !user.password_hash) {
            return res.status(401).json({ error: "Email belum terdaftar atau akun ini memakai Google." });
        }

        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) return res.status(401).json({ error: "Password salah." });

        const token = jwt.sign({ id_pengguna: user.id_pengguna, email: user.email }, process.env.JWT_SECRET, { expiresIn: "7d" });
        return res.status(200).json({
            user: {
                id_pengguna: user.id_pengguna,
                nama: user.nama,
                email: user.email,
                url_foto: user.url_foto,
                provider: user.provider,
            },
            token,
        });
    } catch (err) {
        if (err.code === "23505") return res.status(409).json({ error: "Email sudah terdaftar. Silakan login." });
        return res.status(500).json({ error: "Gagal terhubung ke database: " + err.message });
    }
};