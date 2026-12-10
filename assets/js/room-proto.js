/* =========================================================
   TWINKLE CAM — Protokol room "Undang teman" (dipakai HOST dan halaman TEMAN)
   ---------------------------------------------------------
   ATURAN GILIRAN (satu sumber kebenaran, ubah di sini saja):
     foto ke-1,3,5,... = pengundang (host)
     foto ke-2,4,6,... = teman yang diundang, 1 foto per teman (urut sesuai masuknya)
   Jadi N teman = 2N foto:  1 teman -> 2 foto (Strip 2) | 2 -> 4 (Kotak 2×2) | 3 -> 6 (3×2) | 4 -> 8 (4×2, MAKSIMAL)

   PESAN (JSON teks lewat PeerJS DataConnection; foto/preview = header JSON + potongan biner)
     teman -> host : join{cid,name,v} chat{text} photo{i,size}+biner fail{i,msg}
                     stk{id,e,fx,fy} stk-undo{} fi{v} cap{v} bye{}
     host  -> teman: welcome{...} reject{reason} roster{friends} phase{phase,...} turn{i,num,who,host}
                     shoot{i,num,timer,n,tw,th} cancel{} chat{name,who,text,ts} preview{seq,size}+biner done{} end{}
   Foto TIDAK lewat server: PeerJS hanya mempertemukan perangkat.
   ========================================================= */
   /* Protokol room "Undang teman" (1 akun = 1 grid, maks 7 teman = 8 akun) */
window.RoomProto = (() => {
    const VERSION = 2;
    const FRIEND_OPTIONS = [1, 3, 5, 7];
    const MAX_FRIENDS = 7;
    const CHUNK = 64 * 1024;
    const PER_FRIEND_STICKERS = 6;
    const LAYOUTS_FOR = {
        2: ["s2", "h2"], // 2×1 atau 1×2
        4: ["g4", "s4"], // 2×2 atau 4×1
        6: ["d3", "h6"], // 3×2 atau 2×3
        8: ["d4", "h8"], // 4×2 atau 2×4
    };
    const LAYOUT_FOR = { 2: "s2", 4: "g4", 6: "d3", 8: "d4" };

    const photosFor = (friends) => friends + 1;
    const ownerOf = (i) => (i === 0 ? { host: true } : { host: false, slot: i - 1 });
    const plan = (friends) => Array.from({ length: photosFor(friends) }, (_, i) => ({ i, num: i + 1, ...ownerOf(i) }));
    const numbersOf = (friends, slot) => plan(friends).filter((p) => (slot === "host" ? p.host : p.slot === slot)).map((p) => p.num);

    const clean = (s, max) => String(s ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
    const parse = (d) => {
        try {
            const m = JSON.parse(d);
            return m && typeof m === "object" && typeof m.t === "string" ? m : null;
        } catch {
            return null;
        }
    };
    const rand = (n = 8) => Math.random().toString(36).slice(2, 2 + n);
    const hue = (s) => {
        let h = 0;
        for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 360;
        return h;
    };
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

    async function sendBlob(conn, meta, blob) {
        const buf = await blob.arrayBuffer();
        conn.send(JSON.stringify({ ...meta, size: buf.byteLength }));
        for (let o = 0; o < buf.byteLength; o += CHUNK) {
            conn.send(buf.slice(o, o + CHUNK));
            while (conn.dataChannel && conn.dataChannel.bufferedAmount > 1e6) await sleep(30);
        }
    }

    function receiver(onBlob, type = "image/jpeg", maxBytes = 6 * 1024 * 1024) {
        let rx = null;
        return {
            text(meta) {
                rx = meta.size > 0 && meta.size <= maxBytes ? { meta, parts: [], got: 0 } : null;
            },
            bin(buf) {
                if (!rx) return;
                rx.parts.push(buf);
                rx.got += buf.byteLength;
                if (rx.got >= rx.meta.size) {
                    const { meta, parts } = rx;
                    rx = null;
                    onBlob(meta, new Blob(parts, { type }));
                }
            },
            reset() {
                rx = null;
            },
        };
    }

    function drawQR(text, canvas) {
        const qr = qrcode(0, "M");
        qr.addData(text);
        qr.make();
        const n = qr.getModuleCount(), q = 4, s = Math.max(3, Math.floor(560 / (n + q * 2)));
        canvas.width = canvas.height = s * (n + q * 2);
        const g = canvas.getContext("2d");
        g.fillStyle = "#fff";
        g.fillRect(0, 0, canvas.width, canvas.height);
        g.fillStyle = "#1c1740";
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) g.fillRect((c + q) * s, (r + q) * s, s, s);
    }

    return { VERSION, FRIEND_OPTIONS, MAX_FRIENDS, CHUNK, PER_FRIEND_STICKERS, LAYOUTS_FOR, LAYOUT_FOR, photosFor, ownerOf, plan, numbersOf, clean, parse, rand, hue, sleep, sendBlob, receiver, drawQR };
})();