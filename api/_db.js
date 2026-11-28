const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");
const jwt = require("jsonwebtoken");

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL?.includes("localhost") ? false : { rejectUnauthorized: false },
});

function verifyToken(req) {
    const auth = req.headers.authorization || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
    if (!token) return null;
    try {
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch {
        return null;
    }
}

function saveDataUrl(dataUrl, prefix = "file") {
    if (!dataUrl || typeof dataUrl !== "string") return null;
    if (dataUrl.startsWith("/") || dataUrl.startsWith("http")) return dataUrl;

    const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
    if (!match) return null;

    const mime = match[1];
    const ext = mime.includes("gif") ? "gif" : mime.includes("jpeg") || mime.includes("jpg") ? "jpg" : "png";
    const fileName = `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const uploadDir = path.join(process.cwd(), "assets", "uploads");

    fs.mkdirSync(uploadDir, { recursive: true });
    fs.writeFileSync(path.join(uploadDir, fileName), Buffer.from(match[2], "base64"));

    return `/assets/uploads/${fileName}`;
}

module.exports = { pool, verifyToken, saveDataUrl };