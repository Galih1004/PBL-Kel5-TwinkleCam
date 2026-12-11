/* =========================================================
   TWINKLE CAM — Antarmuka TEMAN yang diundang (menu/gabung.php), khusus HP
   Alur: gerbang (jika dibuka di komputer) -> intro (nama + kamera) -> sambung ke pengundang (PeerJS)
         -> lobby / jepret bergantian (sesuai susunan posisi) -> hias bersama (stiker, filter, teks) -> selesai.
   Teman berhenti setelah hias: hasil akhir hanya bisa dilihat & diunduh pengundang.
   Aturan giliran dan format pesan: room-proto.js. Sisi pengundang: room-host.js.
   ========================================================= */
(() => {
    const P_ = RoomProto;
    const $ = (s) => document.querySelector(s);
    const params = new URLSearchParams(location.search);
    const ROOM_ID = P_.clean(params.get("r") || "", 60);
    const LS = {
        get: (k) => { try { return localStorage.getItem(k) } catch { return null } },
        set: (k, v) => { try { localStorage.setItem(k, v) } catch {} },
    };
    const G = {
        peer: null, conn: null, stream: null, facing: "user", mirror: true, busy: false, cancel: false, over: false,
        name: "", cid: "", you: null, host: "Pengundang", N: 0, n: 0, owners: ["host", 0], ar: 16 / 9, roster: [], have: [], nowI: -1,
        swapMode: false, swapPending: false,
        emo: [], filters: [], fi: 0, cap: "", sel: null, mine: 0, tab: "stk", retries: 0, rx: null, prevSeq: 0, prevUrl: null,
        unread: 0, chatOpen: false, screen: "", phase: "",
    };
    const send = (obj) => { try { if (G.conn && G.conn.open) G.conn.send(JSON.stringify(obj)) } catch {} };
    const initial = (n) => (String(n).trim().charAt(0) || "?").toUpperCase();
    const hhmm = (ts) => new Date(ts).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

    /* ---------- Layar & toast ---------- */
    function show(id) {
        document.querySelectorAll(".g-screen").forEach((s) => (s.hidden = s.id !== id));
        G.screen = id;
        updateFab();
    }
    let toastT = 0;
    function toast(t) {
        const e = $("#gToast");
        e.textContent = t;
        e.hidden = false;
        clearTimeout(toastT);
        toastT = setTimeout(() => (e.hidden = true), 2600);
    }
    function showState(title, text, { spin = false, retry = false } = {}) {
        $("#gStateTitle").textContent = title;
        $("#gStateText").textContent = text || "";
        $("#gSpin").hidden = !spin;
        $("#gRetry").hidden = !retry;
        show("gState");
    }

    /* ---------- Kamera ---------- */
    const CAM_ERR = {
        NotAllowedError: "Izin kamera ditolak. Buka pengaturan browser, izinkan kamera untuk situs ini, lalu coba lagi.",
        PermissionDeniedError: "Izin kamera ditolak. Buka pengaturan browser, izinkan kamera untuk situs ini, lalu coba lagi.",
        NotFoundError: "Kamera tidak ditemukan di perangkat ini.",
        NotReadableError: "Kamera sedang dipakai aplikasi lain. Tutup aplikasi itu lalu coba lagi.",
        NoMedia: "Browser ini tidak mengizinkan kamera. Buka link lewat HTTPS memakai Chrome atau Safari terbaru.",
    };
    function isVerticalOrientation() {
        const screenVert =
            (window.innerWidth > 0 && window.innerHeight > 0 && window.innerHeight > window.innerWidth) ||
            (typeof screen !== "undefined" && screen.orientation && typeof screen.orientation.type === "string" && screen.orientation.type.startsWith("portrait") && window.innerHeight > window.innerWidth);
        const v = $("#gVideo");
        const camVert = v && v.videoWidth > 0 && v.videoHeight > 0 && v.videoHeight > v.videoWidth;
        return Boolean(screenVert || camVert);
    }
    let lastVertState = null;
    function updateOrientationNotice(forceToast = false) {
        const vert = isVerticalOrientation();
        const w1 = $("#gOrientWarn");
        const w2 = $("#gIntroOrientWarn");
        const mask = $("#gOrientMask");
        if (w1) w1.hidden = !vert;
        if (w2) w2.hidden = !vert;
        if (mask) mask.hidden = !vert;
        if (vert && (lastVertState !== true || forceToast)) {
            toast("⚠️ Posisi HP vertikal! Putar HP ke posisi landscape (miring) untuk foto bersama.");
        } else if (!vert && lastVertState === true) {
            toast("✓ Posisi kamera sudah landscape");
        }
        lastVertState = vert;
        return !vert;
    }
    async function lockLandscapeIfPossible() {
        try {
            if (screen.orientation && screen.orientation.lock) {
                await screen.orientation.lock("landscape");
            }
        } catch {}
    }
    async function startCamera() {
        stopCamera();
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw { name: "NoMedia" };
        const tries = [
            { video: { facingMode: { ideal: G.facing }, width: { ideal: 1280 }, height: { ideal: 720 }, aspectRatio: { ideal: 16 / 9 } }, audio: false },
            { video: { facingMode: { ideal: G.facing }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
            { video: true, audio: false },
        ];
        let err = null;
        for (const c of tries) {
            try { G.stream = await navigator.mediaDevices.getUserMedia(c); err = null; break } catch (e) { err = e; if (/NotAllowed|Permission|Security/.test(e.name)) break }
        }
        if (err) throw err;
        const v = $("#gVideo");
        v.srcObject = G.stream;
        try { await v.play() } catch {}
        const t = G.stream.getVideoTracks()[0], st = t && t.getSettings ? t.getSettings() : {};
        G.mirror = st.facingMode ? st.facingMode === "user" : G.facing === "user";
        $("#gCam").classList.toggle("mirror", G.mirror);
        fitGuide();
        updateOrientationNotice(true);
    }
    function stopCamera() {
        if (G.stream) G.stream.getTracks().forEach((t) => t.stop());
        G.stream = null;
        $("#gVideo").srcObject = null;
    }
    /* Bingkai putus-putus = area yang benar-benar masuk ke foto (rasio dari pengundang) */
    function fitGuide() {
        const v = $("#gVideo"), vw = v.videoWidth, vh = v.videoHeight;
        if (!vw || !vh) return;
        const landAr = Math.max(G.ar || 16 / 9, 4 / 3);
        $("#gCam").style.aspectRatio = String(Math.min(Math.max(vw / vh, 1.333), 1.85));
        const r = landAr, g = $("#gGuide");
        g.style.setProperty("--gw", Math.min(1, (vh * r) / vw) * 100 + "%");
        g.style.setProperty("--gh", Math.min(1, vw / (r * vh)) * 100 + "%");
        updateOrientationNotice(false);
    }
    $("#gVideo").addEventListener("loadedmetadata", fitGuide);
    $("#gFlip").onclick = async () => {
        G.facing = G.facing === "user" ? "environment" : "user";
        try { await startCamera() } catch (e) { toast(CAM_ERR[e.name] || "Kamera tidak bisa dibalik") }
    };
    function snap(v, tw, th, mirror) {
        if (th > tw) [tw, th] = [th, tw];
        const c = document.createElement("canvas");
        c.width = tw;
        c.height = th;
        const g = c.getContext("2d");
        g.imageSmoothingQuality = "high";
        const sw = v.videoWidth, sh = v.videoHeight, r = tw / th;
        let cw = sw, ch = sh;
        if (sw / sh > r) cw = sh * r; else ch = sw / r;
        if (mirror) { g.translate(tw, 0); g.scale(-1, 1) }
        g.drawImage(v, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, tw, th);
        return c;
    }

    /* ---------- Koneksi ke pengundang ---------- */
    function closeNet() {
        const c = G.conn, p = G.peer;
        G.conn = G.peer = null;
        try { c && c.close() } catch {}
        try { p && p.destroy() } catch {}
    }
    function connect() {
        closeNet();
        showState("Menghubungkan…", "Mencari pengundang…", { spin: true });
        const p = (G.peer = new Peer(window.PEER_OPTS || {}));
        let opened = false;
        const fail = (title, text, retry) => { clearTimeout(to); showState(title, text, { retry }) };
        const to = setTimeout(() => !opened && fail("Tidak bisa terhubung", "Pastikan halaman pengundang masih terbuka dan internetmu aktif.", true), 25000);
        p.on("error", (e) =>
            e.type === "peer-unavailable"
                ? fail("Room tidak ditemukan", "Pengundang mungkin sudah menutup room. Minta QR yang baru.", false)
                : fail("Gagal menyambung", "(" + (e.type || e.message) + ") Periksa internetmu lalu coba lagi.", true),
        );
        p.on("open", () => {
            const c = (G.conn = p.connect(ROOM_ID, { reliable: true }));
            G.rx = P_.receiver(onBlob);
            c.on("open", () => { opened = true; clearTimeout(to); send({ t: "join", v: P_.VERSION, cid: G.cid, name: G.name }) });
            c.on("data", onData);
            c.on("close", () => onClose(c));
            c.on("error", () => onClose(c));
        });
    }
    function onClose(c) {
        if (G.conn !== c || G.over) return;
        G.swapMode = false;
        G.swapPending = false;
        if (G.retries < 3) { // jaringan HP sering putus sebentar: coba sambung lagi otomatis (slot tetap dicadangkan pengundang)
            G.retries++;
            $("#gStatus").textContent = "Menyambung ulang…";
            $("#gStatus").className = "g-chip bad";
            setTimeout(connect, 1200 * G.retries);
        } else showState("Koneksi terputus", "Tekan Coba lagi untuk masuk kembali ke room.", { retry: true });
    }
    $("#gRetry").onclick = () => { G.retries = 0; connect() };

    /* ---------- Pesan dari pengundang ---------- */
    function onData(d) {
        if (typeof d !== "string") return G.rx && G.rx.bin(d);
        const m = P_.parse(d);
        if (!m) return;
        if (m.t === "preview") return G.rx.text(m);
        const h = H[m.t];
        if (h) h(m);
    }
    const H = {
        welcome(m) {
            G.retries = 0;
            G.you = m.you; G.host = m.host; G.N = m.N; G.n = m.n;
            G.owners = P_.normalizeOwners(m.N, m.owners);
            G.swapMode = false;
            G.swapPending = false;
            G.ar = m.ar || G.ar; G.emo = m.emo || []; G.filters = m.filters || []; G.fi = m.fi || 0; G.cap = m.cap || ""; G.have = Array.isArray(m.have) ? m.have : [];
            LS.set("twinkle_cid_" + ROOM_ID, G.cid);
            $("#gChatList").innerHTML = "";
            (m.history || []).forEach(addChat);
            G.unread = 0;
            fitGuide();
            $("#gStatus").textContent = "Terhubung ✓";
            $("#gStatus").className = "g-chip ok";
            applyPhase(m.phase);
            renderSeq();
        },
        reject(m) {
            G.over = true;
            closeNet();
            stopCamera();
            const t = { full: ["Room penuh", "Semua kursi sudah terisi."], started: ["Room sudah dimulai", "Sesi foto sudah berjalan. Minta pengundang membuat room baru."], ended: ["Room sudah ditutup", "Minta pengundang membuat QR yang baru."], version: ["Versi halaman berbeda", "Muat ulang halaman ini lalu coba lagi."] }[m.reason] || ["Tidak bisa masuk", "Minta QR yang baru dari pengundang."];
            showState(t[0], t[1]);
        },
        roster(m) {
            G.host = m.host || G.host;
            if (m.owners) G.owners = P_.normalizeOwners(G.N, m.owners);
            G.roster = m.friends || [];
            renderRoster();
            renderSeq();
        },
        phase(m) {
            if (m.n) G.n = m.n;
            if (m.owners) G.owners = P_.normalizeOwners(G.N, m.owners);
            if (m.phase !== "lobby" && m.phase !== "shoot") {
                G.swapMode = false;
                G.swapPending = false;
            }
            if (m.phase === "edit") { G.fi = m.fi ?? G.fi; G.cap = m.cap ?? G.cap }
            applyPhase(m.phase);
            renderSeq();
        },
        turn(m) {
            G.nowI = m.i;
            const mine = !m.host && G.you && m.slot === G.you.slot;
            setTurn(mine ? `Giliranmu! Foto ke-${m.num}` : `Giliran ${m.who} · foto ke-${m.num}`, mine);
            renderSeq();
        },
        shoot: onShoot,
        cancel() { G.cancel = true },
        progress(m) { G.have = Array.isArray(m.have) ? m.have : []; renderSeq() },
        "swap-res"(m) {
            G.swapPending = false;
            renderSeq();
            if (m.msg) toast(m.msg);
        },
        chat: addChat,
        "stk-full"() { G.mine = P_.PER_FRIEND_STICKERS; updateQuota(); toast("Batas " + P_.PER_FRIEND_STICKERS + " stiker per orang") },
        done() { G.over = true; closeNet(); stopCamera(); $("#gDoneTitle").textContent = "Selesai, " + G.name + "!"; show("gDone") },
        end() { G.over = true; closeNet(); stopCamera(); showState("Room ditutup", "Pengundang mengakhiri room. Terima kasih sudah ikut! 🎉") },
    };
    function onBlob(meta, blob) {
        if (meta.t !== "preview" || meta.seq < G.prevSeq) return;
        G.prevSeq = meta.seq;
        if (G.prevUrl) URL.revokeObjectURL(G.prevUrl);
        G.prevUrl = URL.createObjectURL(blob);
        const im = $("#gPrev");
        im.src = G.prevUrl;
        im.hidden = false;
        $("#gPrevWait").hidden = true;
    }
    function applyPhase(phase) {
        G.phase = phase;
        if (phase === "edit") {
            stopCamera();
            buildTool();
            updateQuota();
            show("gEdit");
        } else {
            show("gRoom");
            if (!G.stream) startCamera().catch((e) => toast(CAM_ERR[e.name] || "Kamera tidak bisa dinyalakan"));
            if (phase === "lobby") setTurn("Menunggu semua teman masuk…", false);
            else if (phase === "shoot") setTurn("Sesi foto dimulai. Tunggu giliranmu…", false);
        }
        renderRoster();
    }

    /* ---------- Giliran & tukar posisi ---------- */
    function setTurn(text, me) {
        const t = $("#gTurn");
        t.textContent = text;
        t.classList.toggle("me", !!me);
    }
    function requestSwapTo(targetI) {
        if (G.busy) return toast("Tunggu giliran jepret selesai dulu ya");
        if (!G.you) return;
        const owners = P_.normalizeOwners(G.N, G.owners);
        const myI = owners.findIndex((o) => o === G.you.slot);
        if (myI < 0 || myI === targetI) return;
        G.swapMode = false;
        G.swapPending = true;
        renderSeq();
        send({ t: "swap-req", targetI });
        toast(`Permintaan tukar ke Foto ke-${targetI + 1} dikirim ke ${G.host}…`);
    }
    async function onShoot(m) {
        const v = $("#gVideo");
        if (G.busy || !G.stream || !v.videoWidth) return send({ t: "fail", i: m.i, msg: "Kamera " + G.name + " belum siap" });
        if (!updateOrientationNotice(true)) {
            setTurn(`⚠️ Putar HP ke landscape! Giliranmu foto ke-${m.num} 📸`, true);
        }
        const timer = Math.min(10, Math.max(1, +m.timer || 3));
        let tw = Math.min(2400, +m.tw || 960), th = Math.min(2400, +m.th || 540);
        if (th > tw) [tw, th] = [th, tw];
        G.busy = true;
        G.cancel = false;
        G.swapMode = false;
        G.nowI = m.i;
        setTurn(`Giliranmu! Foto ke-${m.num}. Bersiap 📸`, true);
        renderSeq();
        try { navigator.vibrate && navigator.vibrate([120, 60, 120]) } catch {}
        for (let t = timer; t > 0; t--) {
            $("#gCountN").textContent = t;
            $("#gCount").classList.remove("on");
            void $("#gCount").offsetWidth;
            $("#gCount").classList.add("on");
            await P_.sleep(1000);
            if (G.cancel) { $("#gCount").classList.remove("on"); G.busy = false; setTurn("Dibatalkan. Tunggu giliranmu lagi.", false); renderSeq(); return }
        }
        $("#gCount").classList.remove("on");
        $("#gFlash").classList.remove("on");
        void $("#gFlash").offsetWidth;
        $("#gFlash").classList.add("on");
        try {
            const c = snap(v, tw, th, G.mirror), blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.9));
            if (!blob) throw new Error("kosong");
            await P_.sendBlob(G.conn, { t: "photo", i: m.i }, blob);
            setTurn(`Foto ke-${m.num} terkirim ✓ Tunggu giliran berikutnya.`, false);
        } catch {
            send({ t: "fail", i: m.i, msg: "Foto " + G.name + " gagal dikirim" });
            setTurn("Foto gagal dikirim. Minta pengundang mengulang.", false);
        }
        G.busy = false;
        renderSeq();
    }
    function renderSeq() {
        const ol = $("#gSeq");
        if (!ol) return;
        ol.innerHTML = "";
        const owners = P_.normalizeOwners(G.N, G.owners);
        const canSwap = (G.phase === "lobby" || G.phase === "shoot") && !G.busy && !G.swapPending && !!G.you;

        const swapBtn = $("#gSwapBtn");
        if (swapBtn) {
            swapBtn.hidden = G.phase !== "lobby" && G.phase !== "shoot";
            swapBtn.disabled = !canSwap;
            swapBtn.textContent = G.swapPending ? "Menunggu persetujuan…" : G.swapMode ? "Batal tukar" : "Tukar posisi";
            swapBtn.onclick = () => {
                if (!canSwap) return;
                G.swapMode = !G.swapMode;
                renderSeq();
                if (G.swapMode) toast("Ketuk nomor posisi tujuan untuk minta tukar");
            };
        }
        const swapHint = $("#gSwapHint");
        if (swapHint) {
            swapHint.textContent = G.swapPending
                ? `Menunggu persetujuan ${G.host}…`
                : G.swapMode
                  ? "Ketuk nomor posisi tujuan untuk minta tukar:"
                  : "Ketuk nomormu untuk minta tukar posisi:";
        }

        for (let i = 0; i < G.n; i++) {
            const o = P_.ownerOf(i, owners), mine = !o.host && G.you && o.slot === G.you.slot;
            const li = document.createElement("li");
            li.className =
                (mine ? "mine " : "") +
                (G.have[i] ? "done " : i === G.nowI ? "now " : "") +
                (mine && G.swapMode ? "is-picked " : "") +
                (!mine && G.swapMode && canSwap ? "is-target " : "");
            li.textContent = i + 1;
            const who = document.createElement("small");
            who.textContent = o.host ? initial(G.host) : initial((G.roster.find((f) => f.slot === o.slot) || {}).name || "T");
            li.appendChild(who);
            li.setAttribute("aria-label", `Foto ${i + 1}${mine ? " (kamu)" : ""}${G.have[i] ? ", sudah diambil" : ""}`);

            if (canSwap) {
                li.setAttribute("role", "button");
                li.tabIndex = 0;
                const handlePick = () => {
                    if (mine) {
                        G.swapMode = !G.swapMode;
                        renderSeq();
                        if (G.swapMode) toast("Ketuk nomor posisi tujuan untuk minta tukar");
                    } else if (G.swapMode) {
                        requestSwapTo(i);
                    } else {
                        toast("Ketuk nomormu dulu untuk memilih posisi tukar");
                    }
                };
                li.onclick = handlePick;
                li.onkeydown = (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handlePick();
                    }
                };
            }
            ol.appendChild(li);
        }
    }
    function renderRoster() {
        const ul = $("#gRoster");
        ul.innerHTML = "";
        const owners = P_.normalizeOwners(G.N, G.owners);
        const row = (name, sub, state, on) => {
            const li = document.createElement("li");
            li.className = on ? "on" : "";
            li.innerHTML = '<span class="avatar"></span><div><b></b><small></small></div><span class="st"></span>';
            const a = li.querySelector(".avatar");
            a.textContent = initial(name);
            a.style.setProperty("--h", P_.hue(name));
            li.querySelector("b").textContent = name;
            li.querySelector("small").textContent = sub;
            li.querySelector(".st").textContent = state;
            ul.appendChild(li);
        };
        const hostNums = P_.numbersOf(G.N, "host", owners);
        row(G.host, "Pengundang" + (hostNums.length ? " · foto ke-" + hostNums.join(", ") : ""), "host", true);
        (G.roster.length ? G.roster : G.you ? [{ slot: G.you.slot, name: G.you.name, online: true, nums: P_.numbersOf(G.N, G.you.slot, owners) }] : []).forEach((f) => {
            const nums = f.nums && f.nums.length ? f.nums : P_.numbersOf(G.N, f.slot, owners);
            row(f.name || "Menunggu teman…", "Foto ke-" + nums.join(", ") + (G.you && f.slot === G.you.slot ? " · kamu" : ""), f.online ? "online" : f.name ? "terputus" : "belum masuk", f.online);
        });
    }

    /* ---------- Hias bersama ---------- */
    function buildTool() {
        const box = $("#gTool");
        box.innerHTML = "";
        document.querySelectorAll("#gTabs button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tab === G.tab)));
        if (G.tab === "stk") {
            const hint = document.createElement("p");
            hint.className = "g-hint";
            hint.textContent = "Pilih stiker, lalu ketuk fotonya untuk menempel.";
            const grid = document.createElement("div");
            grid.className = "g-emos";
            G.emo.forEach((e) => {
                const b = document.createElement("button");
                b.type = "button";
                b.textContent = e;
                b.setAttribute("aria-label", "Stiker " + e);
                b.setAttribute("aria-pressed", String(G.sel === e));
                b.onclick = () => { G.sel = e; buildTool() };
                grid.appendChild(b);
            });
            box.append(hint, grid);
        } else if (G.tab === "fi") {
            const wrap = document.createElement("div");
            wrap.className = "g-chips";
            G.filters.forEach((n, i) => {
                const b = document.createElement("button");
                b.type = "button";
                b.textContent = n;
                b.setAttribute("aria-pressed", String(G.fi === i));
                b.onclick = () => { G.fi = i; send({ t: "fi", v: i }); buildTool() };
                wrap.appendChild(b);
            });
            box.appendChild(wrap);
        } else {
            const row = document.createElement("div");
            row.className = "row";
            const inp = document.createElement("input");
            inp.maxLength = 28;
            inp.value = G.cap;
            inp.placeholder = "Tulisan di bawah foto";
            inp.setAttribute("aria-label", "Tulisan di bawah foto");
            const b = document.createElement("button");
            b.type = "button";
            b.className = "btn btn--cta btn--sm";
            b.textContent = "Kirim";
            b.onclick = () => { G.cap = inp.value; send({ t: "cap", v: inp.value }); toast("Teks dikirim ke pengundang") };
            row.append(inp, b);
            box.appendChild(row);
        }
    }
    function updateQuota() {
        $("#gQuota").textContent = `Stikermu: ${G.mine}/${P_.PER_FRIEND_STICKERS}`;
    }
    $("#gTabs").onclick = (e) => {
        const b = e.target.closest("[data-tab]");
        if (b) { G.tab = b.dataset.tab; buildTool() }
    };
    $("#gPrev").addEventListener("click", (e) => {
        if (G.tab !== "stk") return toast("Buka tab Stiker untuk menempel");
        if (!G.sel) return toast("Pilih stiker dulu ya");
        if (G.mine >= P_.PER_FRIEND_STICKERS) return toast("Batas " + P_.PER_FRIEND_STICKERS + " stiker per orang");
        const im = $("#gPrev"), r = im.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const fx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), fy = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
        send({ t: "stk", e: G.sel, fx, fy });
        G.mine++;
        updateQuota();
        const gh = $("#gGhost"), box = $("#gPrevBox").getBoundingClientRect(), s = document.createElement("span");
        s.textContent = G.sel;
        s.style.left = e.clientX - box.left + "px";
        s.style.top = e.clientY - box.top + "px";
        gh.appendChild(s);
        setTimeout(() => s.remove(), 1000);
    });
    $("#gUndo").onclick = () => { if (G.mine > 0) { send({ t: "stk-undo" }); G.mine--; updateQuota() } else toast("Belum ada stikermu") };

    /* ---------- Chat ---------- */
    function addChat(m) {
        const ol = $("#gChatList"), li = document.createElement("li");
        if (m.who === "sys") {
            li.className = "cs";
            li.textContent = m.text;
        } else {
            const mine = m.who === "friend" && G.you && m.slot === G.you.slot, nm = m.name || (m.who === "host" ? G.host : "Teman");
            li.className = "cm" + (mine ? " mine" : "");
            li.innerHTML = '<span class="avatar"></span><div><p class="who"><b></b><time></time></p><p class="bub"></p></div>';
            const a = li.querySelector(".avatar");
            a.textContent = initial(nm);
            a.style.setProperty("--h", P_.hue(nm));
            li.querySelector("b").textContent = mine ? "Kamu" : nm;
            li.querySelector("time").textContent = hhmm(m.ts || Date.now());
            li.querySelector(".bub").textContent = m.text;
            if (!mine && !G.chatOpen) { G.unread++; updateFab() }
        }
        ol.appendChild(li);
        ol.scrollTop = ol.scrollHeight;
        $("#gChatMeta").textContent = "dengan " + G.host + " dan teman";
    }
    function updateFab() {
        const inRoom = G.screen === "gRoom" || G.screen === "gEdit";
        $("#gChatFab").hidden = !inRoom || G.chatOpen;
        $("#gBadge").hidden = !G.unread;
        $("#gBadge").textContent = G.unread > 9 ? "9+" : G.unread;
    }
    function toggleChat(open) {
        G.chatOpen = open;
        $("#gChat").hidden = !open;
        if (open) { G.unread = 0; $("#gChatInput").focus(); const l = $("#gChatList"); l.scrollTop = l.scrollHeight }
        updateFab();
    }
    $("#gChatFab").onclick = () => toggleChat(true);
    $("#gChatClose").onclick = () => toggleChat(false);
    $("#gChatForm").onsubmit = (e) => {
        e.preventDefault();
        const i = $("#gChatInput"), text = P_.clean(i.value, 200);
        if (!text) return;
        i.value = "";
        send({ t: "chat", text });
    };

    /* ---------- Gabung ---------- */
    $("#gForm").onsubmit = async (e) => {
        e.preventDefault();
        const name = P_.clean($("#gName").value, 20);
        const err = $("#gErr");
        err.hidden = true;
        if (!name) { err.textContent = "Isi namamu dulu ya."; err.hidden = false; return }
        G.name = name;
        LS.set("twinkle_guest_name", name);
        $("#gJoin").disabled = true;
        await lockLandscapeIfPossible();
        try {
            await startCamera();
        } catch (ex) {
            $("#gJoin").disabled = false;
            err.textContent = CAM_ERR[ex.name] || "Kamera tidak bisa dibuka (" + (ex.name || "error") + ").";
            err.hidden = false;
            return;
        }
        $("#gJoin").disabled = false;
        try { navigator.wakeLock && navigator.wakeLock.request("screen").catch(() => {}) } catch {}
        connect();
    };

    /* ---------- Mulai ---------- */
    function init() {
        if (!ROOM_ID || typeof Peer === "undefined") return showState("Link tidak valid", "Pindai ulang QR dari pengundang, atau minta link yang baru.");
        G.cid = LS.get("twinkle_cid_" + ROOM_ID) || P_.rand(16);
        $("#gName").value = LS.get("twinkle_guest_name") || "";
        const desktop = window.matchMedia && matchMedia("(min-width: 900px) and (pointer: fine)").matches;
        if (desktop && !sessionStorage.getItem("twinkle_gate_ok")) {
            show("gGate");
            try { P_.drawQR(location.href, $("#gGateQr")) } catch {}
            $("#gGateGo").onclick = () => { try { sessionStorage.setItem("twinkle_gate_ok", "1") } catch {} show("gIntro") };
        } else show("gIntro");
        updateOrientationNotice(false);
        window.addEventListener("resize", () => updateOrientationNotice(false));
        window.addEventListener("orientationchange", () => setTimeout(() => updateOrientationNotice(true), 150));
    }
    init();
})();