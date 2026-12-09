// Server uji (dipakai room_e2e.js): meniru PHP + PeerJS dikosongkan (diganti Peer tiruan di tes)
const http = require("http"), fs = require("fs"), path = require("path");
const BASE = "/PBL-Kel5-TwinkleCam", ROOT = process.env.SITE_ROOT || path.resolve(__dirname, "../..");
const types = { ".php": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".json": "application/json", ".webmanifest": "application/json", ".svg": "image/svg+xml" };
http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split("?")[0]);
  if (!u.startsWith(BASE + "/")) { res.writeHead(404); return res.end("404"); }
  if (u.endsWith("/vendor/peerjs.min.js")) { res.writeHead(200, { "Content-Type": "text/javascript" }); return res.end("/* stub: Peer tiruan dipasang oleh tes */"); }
  if (u.startsWith(BASE + "/api/")) { res.writeHead(401, { "Content-Type": "application/json" }); return res.end("[]"); }
  const f = path.join(ROOT, u.slice(BASE.length));
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end("404 " + u); }
  const ext = path.extname(f); let body = fs.readFileSync(f);
  if (ext === ".php") body = Buffer.from(body.toString().replace(/<\?php[\s\S]*?\?>/g, "").replace(/<\?=[\s\S]*?\?>/g, "null"));
  res.writeHead(200, { "Content-Type": types[ext] || "application/octet-stream" }); res.end(body);
}).listen(+(process.env.PORT || 8840), () => console.log("Server uji siap di http://localhost:" + (process.env.PORT || 8840) + BASE + "/"));
