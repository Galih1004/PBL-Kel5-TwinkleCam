/* =========================================================
   TWINKLE CAM — Protokol room "Undang teman" (dipakai HOST dan halaman TEMAN)
   ---------------------------------------------------------
   ATURAN GILIRAN (1 akun = 1 grid, maks 7 teman = 8 akun):
     Susunan default: foto ke-1 = pengundang (host), foto ke-2..N+1 = teman 1..N (dapat ditukar posisinya).
     Pilihan jumlah teman: 1 teman -> 2 foto (2×1 / 1×2) | 3 -> 4 (2×2 / 4×1) | 5 -> 6 (3×2) | 7 -> 8 (4×2, MAKSIMAL).

   PESAN (JSON teks lewat PeerJS DataConnection; foto/preview = header JSON + potongan biner)
     teman -> host : join{cid,name,v} chat{text} photo{i,size}+biner fail{i,msg}
                     swap-req{targetI} stk{id,e,fx,fy} stk-undo{} fi{v} cap{v} bye{}
     host  -> teman: welcome{...} reject{reason} roster{host,owners,friends} phase{phase,...} turn{i,num,who,host}
                     shoot{i,num,timer,n,tw,th} cancel{} progress{have} swap-res{ok,msg}
                     chat{name,who,text,ts} preview{seq,size}+biner done{} end{}
   Foto TIDAK lewat server: PeerJS hanya mempertemukan perangkat.
   ========================================================= */
window.RoomProto = (() => {
    const VERSION = 2;
    const FRIEND_OPTIONS = [1, 3, 5, 7];
    const MAX_FRIENDS = 7;
    const CHUNK = 64 * 1024;
    const PER_FRIEND_STICKERS = 6;
    const LAYOUTS_FOR = {
        2: ["s2", "h2"],
        4: ["g4", "s4"],
        6: ["d3"],
        8: ["d4"],
    };
    const LAYOUT_FOR = { 2: "s2", 4: "g4", 6: "d3", 8: "d4" };

    const photosFor = (friends) => friends + 1;
    const defaultOwners = (friends) => Array.from({ length: photosFor(friends) }, (_, i) => (i === 0 ? "host" : i - 1));
    const normalizeOwners = (friends, owners) => {
        const total = photosFor(friends);
        if (!Array.isArray(owners) || owners.length !== total) return defaultOwners(friends);
        const expected = new Set(defaultOwners(friends));
        const seen = new Set();
        for (const item of owners) {
            const val = item === "host" ? "host" : Number.isInteger(item) ? item : null;
            if (val === null || !expected.has(val) || seen.has(val)) return defaultOwners(friends);
            seen.add(val);
        }
        return owners.map((item) => (item === "host" ? "host" : Number(item)));
    };
    const ownerOf = (i, owners) => {
        const val = Array.isArray(owners) && i >= 0 && i < owners.length ? owners[i] : i === 0 ? "host" : i - 1;
        return val === "host" ? { host: true } : { host: false, slot: val };
    };
    const plan = (friends, owners) => {
        const list = normalizeOwners(friends, owners);
        return list.map((_, i) => ({ i, num: i + 1, ...ownerOf(i, list) }));
    };
    const numbersOf = (friends, slot, owners) =>
        plan(friends, owners)
            .filter((p) => (slot === "host" ? p.host : p.slot === slot))
            .map((p) => p.num);

    const clean = (v, max = 200) =>
        String(v ?? "")
            .replace(/<[^>]*>/g, "")
            .replace(/[\u0000-\u001f\u007f]/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, max);

    const parse = (s) => {
        try {
            const o = JSON.parse(s);
            return o && typeof o === "object" ? o : null;
        } catch {
            return null;
        }
    };

    const rand = (len = 8) => {
        const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
        let out = "";
        const buf =
            typeof crypto !== "undefined" && crypto.getRandomValues
                ? crypto.getRandomValues(new Uint8Array(len))
                : null;
        for (let i = 0; i < len; i++) {
            const idx = buf ? buf[i] % chars.length : Math.floor(Math.random() * chars.length);
            out += chars[idx];
        }
        return out;
    };

    const hue = (str) => {
        const s = String(str || "");
        let h = 0;
        for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
        return h % 360;
    };

    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

    async function sendBlob(conn, meta, blob) {
        if (!conn || !conn.open || !blob) throw new Error("Koneksi tertutup");
        const buf = await blob.arrayBuffer();
        conn.send(JSON.stringify({ ...meta, size: buf.byteLength, mime: blob.type || "application/octet-stream" }));
        for (let o = 0; o < buf.byteLength; o += CHUNK) {
            if (!conn.open) throw new Error("Koneksi terputus");
            conn.send(buf.slice(o, o + CHUNK));
            while (conn.dataChannel && conn.dataChannel.bufferedAmount > 1e6) await sleep(30);
        }
    }

    function receiver(onBlob) {
        let cur = null;
        return {
            text(meta) {
                if (!meta || !Number.isFinite(+meta.size) || +meta.size <= 0) {
                    cur = null;
                    return;
                }
                cur = { meta, parts: [], got: 0 };
            },
            bin(chunk) {
                if (!cur || !chunk) return;
                const len =
                    typeof chunk.byteLength === "number"
                        ? chunk.byteLength
                        : typeof chunk.size === "number"
                          ? chunk.size
                          : 0;
                if (!len) return;
                cur.parts.push(chunk);
                cur.got += len;
                if (cur.got >= cur.meta.size) {
                    const done = cur;
                    cur = null;
                    try {
                        const blob = new Blob(done.parts, { type: done.meta.mime || "application/octet-stream" });
                        onBlob(done.meta, blob);
                    } catch {}
                }
            },
        };
    }

    function drawQR(text, cv) {
        if (!cv || typeof qrcode === "undefined") return;
        const qr = qrcode(0, "M");
        qr.addData(text);
        qr.make();
        const n = qr.getModuleCount(),
            q = 4,
            s = Math.max(3, Math.floor(560 / (n + q * 2)));
        cv.width = cv.height = s * (n + q * 2);
        const g = cv.getContext("2d");
        g.fillStyle = "#fff";
        g.fillRect(0, 0, cv.width, cv.height);
        g.fillStyle = "#1c1740";
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) g.fillRect((c + q) * s, (r + q) * s, s, s);
    }

    return {
        VERSION, FRIEND_OPTIONS, MAX_FRIENDS, CHUNK, PER_FRIEND_STICKERS, LAYOUTS_FOR, LAYOUT_FOR,
        photosFor, defaultOwners, normalizeOwners, ownerOf, plan, numbersOf,
        clean, parse, rand, hue, sleep, sendBlob, receiver, drawQR,
    };
})();
