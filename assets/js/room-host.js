/* =========================================================
   TWINKLE CAM — Room foto bersama, sisi PENGUNDANG (host)
   Dimuat SETELAH photobooth.js (memakai S, LAY, FR, FI, EMO, dims, paint, render, grab, waitC, buildSlots...).
   Alur:  Undang teman -> pilih jumlah teman (1-7) -> buat room (QR) -> lobby (tunggu semua masuk) -> Mulai
          -> JEPRET bergantian (sesuai susunan posisi) -> HIAS bersama (teman: stiker/filter/teks)
          -> HASIL (hanya kamu yang bisa lihat & unduh; teman berhenti di akhir hias).
   Protokol pesan & aturan giliran: lihat room-proto.js.  Foto TIDAK lewat server (PeerJS hanya mempertemukan perangkat).
   ========================================================= */
window.RoomHost = (() => {
    const P_ = RoomProto;
    const q = (s) => document.querySelector(s);
    const R = {
        phase: "off",
        peer: null,
        id: null,
        N: 1,
        link: "",
        friends: [],
        chat: [],
        wait: null,
        unread: 0,
        chatOpen: false,
        setupN: 1,
        setupLay: "s2",
        setupOwners: ["host", 0],
        setupPick: -1,
        owners: ["host", 0],
        pick: -1,
        swapReq: null,
        seq: 0,
        sending: false,
        timer: 0,
    };
    const LAY_LABEL = { s2: "2×1 (Strip 2)", g4: "2×2 (Kotak)", s4: "4×1 (Strip 4)", d3: "3×2", d4: "4×2" };
    // phase: off | lobby | shoot | edit | done
    const hostName = () => P_.clean((TC.auth.user() || {}).name, 20) || "Pengundang";
    const nameOf = (k) => (R.friends[k] && R.friends[k].name) || "Teman " + (k + 1);
    const online = () => R.friends.filter((f) => f.online).length;
    const G = () => P_.photosFor(R.N);
    const clamp01 = (v) => Math.min(1, Math.max(0, Number.isFinite(+v) ? +v : 0.5));
    const sendTo = (k, obj) => {
        const f = R.friends[k];
        if (!f || !f.online || !f.conn || !f.conn.open) return false;
        try {
            f.conn.send(JSON.stringify(obj));
            return true;
        } catch {
            return false;
        }
    };
    const all = (obj, except = -1) => R.friends.forEach((_, k) => k !== except && sendTo(k, obj));
    let lastProg = "";
    const initial = (name) => (String(name).trim().charAt(0) || "?").toUpperCase();

    /* ---------- Susunan & tukar posisi foto ---------- */
    function renderPlanList(el, friendsCount, owners, pickIdx, useActualNames) {
        if (!el) return;
        const items = P_.plan(friendsCount, owners);
        el.innerHTML = items
            .map((p) => {
                const who = p.host ? "Kamu" : useActualNames ? nameOf(p.slot) : "Teman " + (p.slot + 1);
                const picked = pickIdx === p.i;
                const target = pickIdx >= 0 && pickIdx !== p.i;
                return `<li class="rs-pill ${p.host ? "host" : "friend"}${picked ? " is-picked" : ""}${target ? " is-target" : ""}" data-idx="${p.i}" role="button" tabindex="0" aria-pressed="${picked}"><b>${p.num}</b><span>${who}</span></li>`;
            })
            .join("");
    }

    function swapSlots(a, b, noticeText) {
        const total = G();
        if (R.phase === "off" || R.phase === "done") return false;
        if (S.busy) {
            toast("Tunggu jepretan selesai dulu ya");
            return false;
        }
        if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0 || a >= total || b >= total || a === b) return false;
        R.owners = P_.normalizeOwners(R.N, R.owners);
        const beforeA = P_.ownerOf(a, R.owners), beforeB = P_.ownerOf(b, R.owners);
        [R.owners[a], R.owners[b]] = [R.owners[b], R.owners[a]];
        R.pick = -1;

        // Ikut tukar foto & klip jika sudah terisi
        const hasPhoto = Boolean(S.photos[a] || S.photos[b]);
        if (hasPhoto) {
            const pa = S.photos[a] || null, pb = S.photos[b] || null;
            const ca = S.clips[a] || null, cb = S.clips[b] || null;
            S.photos[a] = pb;
            S.photos[b] = pa;
            S.clips[a] = cb;
            S.clips[b] = ca;
        }

        if (R.swapReq) {
            const stale = R.swapReq;
            R.swapReq = null;
            sendTo(stale.fromSlot, { t: "swap-res", ok: false, msg: "Susunan posisi diubah oleh pengundang" });
        }
        const labelA = beforeA.host ? hostName() : nameOf(beforeA.slot);
        const labelB = beforeB.host ? hostName() : nameOf(beforeB.slot);
        const msg = noticeText || `Posisi ditukar: ${labelA} ↔ ${labelB} (Foto ke-${a + 1} & ke-${b + 1})`;
        addChat({ who: "sys", text: msg });
        broadcastRoster();
        if (hasPhoto) {
            buildSlots();
            if (typeof render === "function") render();
            if (R.phase === "edit") schedulePreview(50);
        }
        toast(msg);
        return true;
    }

    function renderSwapRequest() {
        const req = R.swapReq;
        const lobbyBox = q("#rlSwapReq"), banner = q("#swapBanner");
        if (!req || R.phase === "off" || R.phase === "done") {
            if (lobbyBox) lobbyBox.hidden = true;
            if (banner) banner.hidden = true;
            return;
        }
        const requester = nameOf(req.fromSlot);
        const targetOwner = P_.ownerOf(req.targetI, R.owners);
        const targetWho = targetOwner.host ? "posisi kamu" : "posisi " + nameOf(targetOwner.slot);
        const text = `${requester} minta tukar ke Foto ke-${req.targetI + 1} (${targetWho}).`;
        if (q("#rlSwapReqText")) q("#rlSwapReqText").textContent = text;
        if (q("#swapBannerText")) q("#swapBannerText").textContent = text;
        if (lobbyBox) lobbyBox.hidden = R.phase !== "lobby";
        if (banner) banner.hidden = R.phase === "lobby";
    }

    function resolveSwapRequest(accept) {
        const req = R.swapReq;
        if (!req) return;
        R.swapReq = null;
        renderSwapRequest();
        const requester = nameOf(req.fromSlot);
        if (!accept) {
            sendTo(req.fromSlot, { t: "swap-res", ok: false, msg: "Permintaan tukar posisi ditolak pengundang" });
            addChat({ who: "sys", text: `Permintaan tukar posisi dari ${requester} ditolak.` });
            return;
        }
        const currentI = R.owners.findIndex((o) => o === req.fromSlot);
        if (currentI < 0 || currentI === req.targetI) {
            sendTo(req.fromSlot, { t: "swap-res", ok: false, msg: "Posisi sudah berubah" });
            return;
        }
        const ok = swapSlots(currentI, req.targetI, `${requester} bertukar ke Foto ke-${req.targetI + 1} (disetujui pengundang)`);
        sendTo(req.fromSlot, { t: "swap-res", ok, msg: ok ? `Posisi ditukar ke Foto ke-${req.targetI + 1} ✓` : "Gagal menukar posisi saat jepret berlangsung" });
    }

    function pickSetupSlot(idx) {
        if (!Number.isInteger(idx) || idx < 0 || idx >= P_.photosFor(R.setupN)) return;
        R.setupOwners = P_.normalizeOwners(R.setupN, R.setupOwners);
        if (R.setupPick < 0) {
            R.setupPick = idx;
            renderSetup();
        } else if (R.setupPick === idx) {
            R.setupPick = -1;
            renderSetup();
        } else {
            const a = R.setupPick, b = idx;
            [R.setupOwners[a], R.setupOwners[b]] = [R.setupOwners[b], R.setupOwners[a]];
            R.setupPick = -1;
            renderSetup();
        }
    }

    function pickRoomSlot(idx) {
        if (R.phase === "off" || R.phase === "done") return;
        if (!Number.isInteger(idx) || idx < 0 || idx >= G()) return;
        R.owners = P_.normalizeOwners(R.N, R.owners);
        if (R.pick < 0) {
            R.pick = idx;
            renderLobby();
            refresh();
        } else if (R.pick === idx) {
            R.pick = -1;
            renderLobby();
            refresh();
        } else {
            swapSlots(R.pick, idx);
        }
    }

    /* ---------- Tata letak mengikuti jumlah teman ---------- */
    function applyLayout(photos, layKey) {
        const key = layKey || P_.LAYOUT_FOR[photos],
            targetSize = window.TSIZE ? window.TSIZE[key] : null,
            f = FR[S.fr];
        if (f && f.ti && (f.n !== photos || (targetSize && window.tsizeOf(f) !== targetSize))) {
            S.fr = Math.max(0, FR.findIndex((x) => x.id === "twinkle"));
        }
        S.lay = key;
        ensureFrame();
        S.photos = [];
        S.clips = [];
        S.free = [];
        S.sel = null;
        S.cntPrev = null;
        syncCount();
        buildSlots();
    }

    /* ---------- Panel undangan (pop-up) ---------- */
    const panel = () => q("#roomPanel");
    function showPanel(step) {
        panel().classList.add("on");
        q("#roomSetup").hidden = step !== "setup";
        q("#roomLobby").hidden = step !== "lobby";
    }
    const hidePanel = () => panel().classList.remove("on");
    const layName = (photos, layKey) => {
        const k = layKey || R.setupLay || P_.LAYOUT_FOR[photos],
            f = FR[S.fr],
            targetSize = window.TSIZE ? window.TSIZE[k] : null;
        return f && f.ti && f.n === photos && (!targetSize || window.tsizeOf(f) === targetSize)
            ? f.name + " (template)"
            : LAY_LABEL[k] || LAY[k].name;
    };

    function renderSetup() {
        const n = R.setupN,
            photos = P_.photosFor(n),
            opts = P_.LAYOUTS_FOR[photos] || [P_.LAYOUT_FOR[photos]];
        if (!opts.includes(R.setupLay)) R.setupLay = opts.includes(S.lay) ? S.lay : opts[0];
        R.setupOwners = P_.normalizeOwners(n, R.setupOwners);
        if (R.setupPick >= photos) R.setupPick = -1;
        q("#rsChips").innerHTML = P_.FRIEND_OPTIONS
            .map((v) => `<button type="button" class="chip" data-n="${v}" aria-pressed="${v === n}">${v} teman</button>`)
            .join("");
        q("#rsLays").innerHTML = opts
            .map((k) => `<button type="button" class="chip" data-lay="${k}" aria-pressed="${k === R.setupLay}">${LAY_LABEL[k] || LAY[k].name}</button>`)
            .join("");
        q("#rsSummary").textContent = `${photos} akun · ${layName(photos, R.setupLay)}`;
        renderPlanList(q("#rsPlan"), n, R.setupOwners, R.setupPick, false);
        q("#rsWarn").hidden = !S.photos.some(Boolean);
    }

    /* ---------- Lobby ---------- */
    const setStat = (t, bad) => {
        const e = q("#roomStat");
        e.textContent = t;
        e.classList.toggle("bad", !!bad);
    };
    function renderLobby() {
        q("#roomTitle").textContent = R.phase === "lobby" ? "Room siap, ajak temanmu" : "Room foto bersama";
        R.owners = P_.normalizeOwners(R.N, R.owners);
        if (R.pick >= G()) R.pick = -1;
        renderPlanList(q("#rlPlan"), R.N, R.owners, R.pick, true);
        const ul = q("#rsRoster");
        ul.innerHTML = "";
        const me = document.createElement("li");
        me.className = "rs-row on";
        me.innerHTML = `<span class="avatar" style="--h:${P_.hue(hostName())}"></span><div><b></b><small></small></div><span class="rs-state">pengundang</span>`;
        me.querySelector(".avatar").textContent = initial(hostName());
        me.querySelector("b").textContent = hostName() + " (kamu)";
        me.querySelector("small").textContent = "Foto ke-" + P_.numbersOf(R.N, "host", R.owners).join(", ");
        ul.appendChild(me);
        R.friends.forEach((f, k) => {
            const li = document.createElement("li");
            li.className = "rs-row" + (f.online ? " on" : "");
            li.innerHTML = `<span class="avatar" style="--h:${f.name ? P_.hue(f.name) : 0}"></span><div><b></b><small></small></div><span class="rs-state"></span>`;
            li.querySelector(".avatar").textContent = f.name ? initial(f.name) : "?";
            li.querySelector("b").textContent = f.name || "Menunggu teman " + (k + 1) + "…";
            li.querySelector("small").textContent = "Foto ke-" + P_.numbersOf(R.N, k, R.owners).join(", ");
            li.querySelector(".rs-state").textContent = f.online ? "online" : f.name ? "terputus" : "belum masuk";
            ul.appendChild(li);
        });
        const ready = online() === R.N && !!R.link;
        const st = q("#roomStart");
        st.hidden = R.phase !== "lobby";
        st.disabled = !ready;
        st.textContent = ready ? "Mulai foto bersama" : `Menunggu teman (${online()}/${R.N})`;
        q("#roomCount").textContent = `${online()}/${R.N} teman masuk`;
        renderSwapRequest();
    }
    const joinUrl = (id) => new URL(TC.link("join"), location.href).href.split("#")[0] + "?r=" + encodeURIComponent(id);

    /* ---------- Buat / tutup room ---------- */
    function createRoom() {
        if (typeof Peer === "undefined" || typeof qrcode === "undefined") return toast("Library QR/PeerJS belum termuat. Muat ulang halaman.");
        if (S.busy) return toast("Tunggu sesi foto selesai dulu ya");
        R.N = R.setupN;
        R.owners = P_.normalizeOwners(R.N, R.setupOwners);
        R.pick = -1;
        R.swapReq = null;
        if (typeof AR !== "undefined" && AR < 1.25 && typeof setAr === "function") setAr(16 / 9);
        try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(() => {}); } catch {}
        applyLayout(G(), R.setupLay);
        R.friends = Array.from({ length: R.N }, () => ({ cid: null, name: "", conn: null, online: false, wait: null, lastChat: 0 }));
        R.chat = [];
        R.unread = 0;
        R.phase = "lobby";
        R.link = "";
        lastProg = "";
        q("#roomLink").value = "";
        setStat("Menghubungkan…");
        showPanel("lobby");
        renderLobby();
        const id = "tcr" + P_.rand(7) + Date.now().toString(36).slice(-4),
            p = (R.peer = new Peer(id, window.PEER_OPTS || {}));
        R.id = id;
        p.on("open", () => {
            R.link = joinUrl(id);
            q("#roomLink").value = R.link;
            P_.drawQR(R.link, q("#roomCanvas"));
            const local = location.protocol === "file:" || /^(localhost|127\.|\[::1\])/.test(location.hostname);
            const insecure = location.protocol !== "https:" && !local;
            setStat(
                local
                    ? "QR siap, tapi alamat ini hanya bisa dibuka di perangkat ini. Buka lewat alamat online (https) agar HP temanmu bisa memindainya."
                    : insecure
                      ? "Alamat ini bukan HTTPS: browser HP akan memblokir kamera temanmu. Buka lewat HTTPS (mis. Vercel atau ngrok)."
                      : "Menunggu teman memindai QR… jangan tutup halaman ini.",
                local || insecure,
            );
            renderLobby();
        });
        p.on("connection", onConn);
        p.on("disconnected", () => {
            try {
                p.reconnect();
            } catch {}
        });
        p.on("error", (e) => setStat("Gagal menyambung (" + (e.type || e.message) + "). Cek internet lalu tekan Ubah jumlah dan coba lagi.", true));
        addChat({ who: "sys", text: "Room dibuat. Ajak " + R.N + " teman lewat QR atau link." });
        checkOrientation(true);
        refresh();
    }
    function closeRoom(reason) {
        if (R.phase === "off") return;
        if (reason === "end") all({ t: "end" });
        const p = R.peer;
        if (p) setTimeout(() => { try { p.destroy() } catch {} }, 400); // beri waktu pesan terakhir terkirim
        if (R.wait) R.wait.resolve(null);
        clearTimeout(R.timer);
        Object.assign(R, {
            phase: "off",
            peer: null,
            id: null,
            link: "",
            friends: [],
            wait: null,
            sending: false,
            unread: 0,
            owners: ["host", 0],
            pick: -1,
            swapReq: null,
        });
        renderSwapRequest();
        hidePanel();
        q("#chatPanel").hidden = true;
        R.chatOpen = false;
        refresh();
    }

    /* ---------- Koneksi masuk dari teman ---------- */
    function onConn(conn) {
        const ctx = { slot: -1, rx: P_.receiver((meta, blob) => onPhoto(ctx.slot, meta, blob)) };
        const timeout = setTimeout(() => ctx.slot < 0 && safeClose(conn), 10000); // tidak mengirim "join" = tutup
        conn.on("data", (d) => {
            if (typeof d === "string") {
                const m = P_.parse(d);
                if (!m) return;
                if (ctx.slot < 0) return m.t === "join" ? onJoin(conn, ctx, m, timeout) : undefined;
                if (m.t === "photo") ctx.rx.text(m);
                else onMsg(ctx.slot, m);
            } else if (ctx.slot >= 0) ctx.rx.bin(d);
        });
        const lost = () => onLeft(conn, ctx);
        conn.on("close", lost);
        conn.on("error", lost);
    }
    const safeClose = (c) => { try { c.close() } catch {} };
    function reject(conn, reason) {
        try {
            conn.send(JSON.stringify({ t: "reject", reason }));
        } catch {}
        setTimeout(() => safeClose(conn), 300);
    }
    function onJoin(conn, ctx, m, timeout) {
        clearTimeout(timeout);
        if (R.phase === "off" || R.phase === "done") return reject(conn, "ended");
        if (m.v !== P_.VERSION) return reject(conn, "version");
        const cid = P_.clean(m.cid, 40),
            name = P_.clean(m.name, 20) || "Teman";
        if (!cid) return reject(conn, "bad");
        let k = R.friends.findIndex((f) => f.cid === cid);
        if (k < 0) {
            if (R.phase !== "lobby") return reject(conn, "started"); // room sudah jalan: hanya peserta lama yang boleh kembali
            k = R.friends.findIndex((f) => !f.cid);
            if (k < 0) return reject(conn, "full");
        }
        const f = R.friends[k];
        if (f.conn && f.conn !== conn) safeClose(f.conn); // buka dari tab lain: koneksi lama diganti
        Object.assign(f, { cid, name, conn, online: true, lastChat: 0 });
        ctx.slot = k;
        sendTo(k, {
            t: "welcome", v: P_.VERSION, you: { slot: k, name, nums: P_.numbersOf(R.N, k, R.owners) }, host: hostName(), N: R.N, n: G(), owners: R.owners, ar: AR,
            lay: layName(G()), phase: R.phase, have: haveNow(), emo: EMO, filters: FI.map((x) => x.name), fi: S.fi, cap: S.cap, history: R.chat.slice(-30),
        });
        if (R.phase === "edit") { sendTo(k, { t: "phase", phase: "edit", fi: S.fi, cap: S.cap }); schedulePreview(50) }
        addChat({ who: "sys", text: name + " bergabung 🎉" });
        broadcastRoster();
        toast(name + " bergabung 🎉");
    }
    function onLeft(conn, ctx) {
        const k = ctx.slot;
        if (k < 0 || !R.friends[k] || R.friends[k].conn !== conn) return;
        const f = R.friends[k],
            nm = f.name;
        f.online = false;
        f.conn = null;
        if (R.wait && R.wait.slot === k) R.wait.resolve(null);
        if (R.swapReq && R.swapReq.fromSlot === k) {
            R.swapReq = null;
            renderSwapRequest();
        }
        if (R.phase === "lobby") Object.assign(f, { cid: null, name: "" }); // di lobby slot dilepas; setelah mulai tetap dicadangkan
        addChat({ who: "sys", text: nm + " terputus" });
        broadcastRoster();
        toast(nm + " terputus");
    }
    function broadcastRoster() {
        R.owners = P_.normalizeOwners(R.N, R.owners);
        all({
            t: "roster",
            host: hostName(),
            owners: R.owners,
            friends: R.friends.map((f, k) => ({ slot: k, name: f.name, online: f.online, nums: P_.numbersOf(R.N, k, R.owners) })),
        });
        renderLobby();
        refresh();
    }

    /* ---------- Pesan dari teman ---------- */
    function onMsg(k, m) {
        const f = R.friends[k];
        if (m.t === "chat") {
            const text = P_.clean(m.text, 200),
                now = Date.now();
            if (!text || now - f.lastChat < 250) return;
            f.lastChat = now;
            addChat({ who: "friend", slot: k, name: f.name, text });
        } else if (m.t === "swap-req") {
            if (R.phase === "off" || R.phase === "done") return;
            const targetI = Number.isInteger(m.targetI) ? m.targetI : +m.i;
            const currentI = R.owners.findIndex((o) => o === k);
            if (currentI < 0 || !Number.isInteger(targetI) || targetI < 0 || targetI >= G() || currentI === targetI) {
                sendTo(k, { t: "swap-res", ok: false, msg: "Posisi tujuan tidak valid" });
                return;
            }
            if (R.swapReq) {
                sendTo(k, { t: "swap-res", ok: false, msg: "Pengundang sedang meninjau permintaan tukar lain" });
                return;
            }
            R.swapReq = { fromSlot: k, targetI };
            renderSwapRequest();
            toast(`${f.name} minta tukar ke Foto ke-${targetI + 1}`);
        } else if (m.t === "fail") {
            if (R.wait && R.wait.slot === k && R.wait.i === m.i) R.wait.resolve(null);
            toast(P_.clean(m.msg, 80) || "Kamera " + f.name + " bermasalah");
        } else if (R.phase === "edit") applyEdit(k, m);
    }
    function onPhoto(k, meta, blob) {
        if (meta.t === "photo" && R.wait && R.wait.slot === k && R.wait.i === meta.i) R.wait.resolve(blob);
    }

    /* ---------- Giliran foto ---------- */
    /* Dipanggil shoot(i) di photobooth.js. Hasil: 'host' (ambil dari kameramu) | 'friend' (minta teman) | 'block' */
    function guardShoot(i) {
        if (R.phase === "off") return "host";
        if (R.phase === "lobby") {
            toast("Tunggu semua teman masuk, lalu tekan “Mulai foto bersama”");
            showPanel("lobby");
            return "block";
        }
        if (R.phase !== "shoot") return "host";
        const o = P_.ownerOf(i, R.owners);
        if (o.host) {
            all({ t: "turn", i, num: i + 1, host: true, who: hostName() });
            return "host";
        }
        return "friend";
    }
    async function shootFriend(i) {
        const k = P_.ownerOf(i, R.owners).slot,
            f = R.friends[k];
        if (!f || !f.online) {
            toast((f && f.name ? f.name : "Temanmu") + " sedang offline. Minta dia membuka link undangan lagi.");
            showPanel("lobby");
            return false;
        }
        if (S.busy) return;
        S.busy = true;
        S.cancel = false;
        const c = q("#count"), cam = q("#cam"), nm = f.name;
        document.body.classList.add("shooting");
        cam.classList.add("busy");
        q("#camStat").textContent = `Foto ${i + 1} dari ${cnt()} · giliran ${nm} 📱`;
        const end = () => {
            c.classList.remove("on");
            cam.classList.remove("busy");
            document.body.classList.remove("shooting");
            S.busy = false;
            S.cancel = false;
            R.wait = null;
            refresh();
        };
        const got = new Promise((res) => (R.wait = { i, slot: k, resolve: res }));
        all({ t: "turn", i, num: i + 1, host: false, slot: k, who: nm }, k);
        sendTo(k, { t: "shoot", i, num: i + 1, timer: S.timer, n: cnt(), tw: W * K, th: H * K });
        for (let t = S.timer; t > 0; t--) {
            q("#countNum").textContent = t;
            c.classList.remove("on");
            void c.offsetWidth;
            c.classList.add("on");
            if (await waitC(1000)) {
                all({ t: "cancel" });
                end();
                toast("Dibatalkan");
                return false;
            }
        }
        c.classList.remove("on");
        const fl = q("#flash");
        fl.classList.add("on");
        const blob = await Promise.race([got, P_.sleep(20000).then(() => null)]);
        fl.classList.remove("on");
        if (!blob) {
            end();
            toast("Foto " + nm + " belum masuk. Coba lagi ya");
            return false;
        }
        let ok = true;
        try {
            const im = window.createImageBitmap ? await createImageBitmap(blob) : await decodeImg(blob);
            S.photos[i] = grab(im, im.width, im.height, false, W * K, H * K);
            S.clips[i] = null;
        } catch {
            ok = false;
        }
        end();
        buildSlots();
        if (!ok) {
            toast("Foto " + nm + " tidak terbaca. Coba lagi ya");
            return false;
        }
        return true;
    }
    function decodeImg(blob) {
        return new Promise((res, rej) => {
            const u = URL.createObjectURL(blob), im = new Image();
            im.onload = () => { URL.revokeObjectURL(u); im.width = im.naturalWidth; res(im) };
            im.onerror = rej;
            im.src = u;
        });
    }
    function start() {
        if (R.phase !== "lobby" || online() !== R.N) return;
        R.phase = "shoot";
        all({ t: "phase", phase: "shoot", n: G(), owners: R.owners });
        const orderText = P_.plan(R.N, R.owners)
            .map((p) => `Foto ke-${p.num}: ${p.host ? hostName() : nameOf(p.slot)}`)
            .join(", ");
        addChat({ who: "sys", text: `Sesi foto dimulai (${orderText}).` });
        hidePanel();
        if (location.hash !== "#/shoot") location.hash = "#/shoot";
        refresh();
        toast("Siap! Tekan “Mulai foto” untuk mulai jepret bergantian 📸");
    }

    /* ---------- Hias bersama: preview ke teman + terapkan edit mereka ---------- */
    function enterEdit() {
        R.phase = "edit";
        all({ t: "phase", phase: "edit", fi: S.fi, cap: S.cap });
        schedulePreview(100);
        toast("Teman bisa menempel stiker sekarang. Kamu yang menyimpan hasil akhirnya.");
        refresh();
    }
    function onRender() {
        if (R.phase === "edit") schedulePreview(350);
    }
    function schedulePreview(ms) {
        clearTimeout(R.timer);
        R.timer = setTimeout(sendPreview, ms);
    }
    function previewBlob() {
        const { w, h } = dims(), sc = Math.min(1, 560 / w), c = document.createElement("canvas");
        c.width = Math.round(w * sc);
        c.height = Math.round(h * sc);
        const g = c.getContext("2d");
        g.imageSmoothingQuality = "high";
        g.setTransform(sc, 0, 0, sc, 0, 0);
        const sel = S.sel;
        S.sel = null; // tanpa kotak pilihan
        paint(g, false);
        S.sel = sel;
        return new Promise((r) => c.toBlob(r, "image/jpeg", 0.72));
    }
    async function sendPreview() {
        if (R.phase !== "edit" || R.sending || !online()) return;
        R.sending = true;
        try {
            const blob = await previewBlob();
            if (blob) for (const f of R.friends) if (f.online && f.conn) await P_.sendBlob(f.conn, { t: "preview", seq: ++R.seq }, blob);
        } catch {}
        R.sending = false;
    }
    function applyEdit(k, m) {
        const nm = nameOf(k);
        if (m.t === "stk") {
            const e = String(m.e || "");
            if (!EMO.includes(e)) return;
            if (S.free.filter((s) => s.by === k).length >= P_.PER_FRIEND_STICKERS) return void sendTo(k, { t: "stk-full" });
            if (S.free.length >= 40) return;
            const { w, h } = dims();
            S.free.push({ e, x: clamp01(m.fx) * w, y: clamp01(m.fy) * h, s: Math.round(Math.max(120, 46 * rat())), r: (Math.random() - 0.5) * 0.5, by: k });
            render();
            addChat({ who: "sys", text: nm + " menempel " + e });
        } else if (m.t === "stk-undo") {
            let idx = -1;
            S.free.forEach((s, i) => s.by === k && (idx = i));
            if (idx < 0) return;
            S.free.splice(idx, 1);
            if (S.sel === idx) S.sel = null;
            else if (S.sel != null && idx < S.sel) S.sel--;
            render();
        } else if (m.t === "fi") {
            const v = +m.v;
            if (!Number.isInteger(v) || !FI[v]) return;
            S.fi = v;
            render();
            if (S.tab === "fi") buildOpts();
            addChat({ who: "sys", text: nm + " memilih filter " + FI[v].name });
        } else if (m.t === "cap") {
            S.cap = P_.clean(m.v, 28);
            render();
            const i = q("#cap");
            if (i) i.value = S.cap;
            addChat({ who: "sys", text: nm + " mengubah teks: “" + S.cap + "”" });
        }
    }
    function finish() {
        if (R.phase !== "shoot" && R.phase !== "edit") return;
        R.phase = "done";
        all({ t: "done" });
        setTimeout(() => closeRoom("done"), 2500);
    }

    /* ---------- Navigasi antar langkah ---------- */
    function onRoute(prev, v) {
        if (R.phase === "off") return;
        if (v === "template") {
            if (R.phase === "lobby") hidePanel();
        } else if (v === "shoot") {
            if (R.phase === "lobby") showPanel("lobby");
            else if (R.phase === "edit") {
                R.phase = "shoot";
                all({ t: "phase", phase: "shoot", n: G(), owners: R.owners });
            }
        } else if (v === "edit") {
            if (R.phase === "shoot" || R.phase === "edit") enterEdit();
        } else if (v === "result") finish();
        else {
            closeRoom("end");
            toast("Room ditutup karena kamu meninggalkan langkah foto");
        }
    }

    /* ---------- Chat ---------- */
    function addChat(m) {
        m.ts = m.ts || Date.now();
        R.chat.push(m);
        if (R.chat.length > 200) R.chat.shift();
        all({ t: "chat", ...m }); // semua pesan (termasuk info sistem) diteruskan ke teman
        renderChat();
        if (m.who === "friend" && !R.chatOpen) {
            R.unread++;
            updateFab();
        }
    }
    const hhmm = (ts) => new Date(ts).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    function renderChat() {
        const ol = q("#chatList");
        if (!ol) return;
        ol.innerHTML = "";
        R.chat.forEach((m) => {
            const li = document.createElement("li");
            if (m.who === "sys") {
                li.className = "chat-sys";
                li.textContent = m.text;
            } else {
                const mine = m.who === "host", nm = mine ? hostName() : m.name;
                li.className = "chat-msg" + (mine ? " mine" : "");
                li.innerHTML = `<span class="avatar" style="--h:${P_.hue(nm)}"></span><div><p class="chat-who"><b></b><time></time></p><p class="chat-bubble"></p></div>`;
                li.querySelector(".avatar").textContent = initial(nm);
                li.querySelector("b").textContent = mine ? "Kamu" : nm;
                li.querySelector("time").textContent = hhmm(m.ts);
                li.querySelector(".chat-bubble").textContent = m.text;
            }
            ol.appendChild(li);
        });
        ol.scrollTop = ol.scrollHeight;
        q("#chatMeta").textContent = online() + 1 + " online";
    }
    function updateFab() {
        const fab = q("#chatFab"), b = q("#chatBadge");
        fab.hidden = R.phase === "off" || R.chatOpen;
        b.hidden = !R.unread;
        b.textContent = R.unread > 9 ? "9+" : R.unread;
    }
    function toggleChat(open) {
        R.chatOpen = open;
        q("#chatPanel").hidden = !open;
        if (open) {
            R.unread = 0;
            renderChat();
            q("#chatInput").focus();
        }
        updateFab();
        checkOrientation(false);
    }

    /* Kabari teman foto mana yang sudah masuk (untuk penanda urutan di HP mereka) */
    const haveNow = () => Array.from({ length: G() }, (_, i) => !!S.photos[i]);
    function progress() {
        if (R.phase !== "shoot" && R.phase !== "edit") return;
        const have = haveNow(), j = JSON.stringify(have);
        if (j === lastProg) return;
        lastProg = j;
        all({ t: "progress", have });
    }

    /* ---------- Tombol "Undang teman" + status di halaman jepret ---------- */
    function refresh() {
        const b = q("#btnInvite"), n = q("#roomNote"), swapBox = q("#roomSwapBox");
        if (!b) return;
        progress();
        b.disabled = !!S.busy;
        b.textContent = R.phase === "off" ? "👫 Undang teman" : R.phase === "lobby" ? `👫 Room: ${online()}/${R.N} teman` : `👫 Room aktif · ${online()}/${R.N} online`;
        n.hidden = false;
        n.textContent =
            R.phase === "off"
                ? "Mau foto bareng? Tekan Undang teman, pilih jumlahnya (1–7 teman), lalu minta temanmu memindai QR di HP. Tiap akun mengisi 1 grid (foto ke-1 kamu, berikutnya teman)."
                : "Kamu: foto ke-" + P_.numbersOf(R.N, "host", R.owners).join(", ") + R.friends.map((f, k) => " · " + (f.name || "Teman " + (k + 1)) + ": foto ke-" + P_.numbersOf(R.N, k, R.owners).join(", ")).join("");
        if (swapBox) {
            const showSwap = R.phase === "shoot" || R.phase === "edit";
            swapBox.hidden = !showSwap;
            if (showSwap) renderPlanList(q("#roomSwapPlan"), R.N, R.owners, R.pick, true);
        }
        renderSwapRequest();
        updateFab();
        checkOrientation(false);
    }
    function open() {
        if (R.phase === "off") {
            if (!P_.FRIEND_OPTIONS.includes(R.setupN)) R.setupN = P_.FRIEND_OPTIONS[0];
            const photos = P_.photosFor(R.setupN),
                opts = P_.LAYOUTS_FOR[photos] || [];
            R.setupLay = opts.includes(S.lay) ? S.lay : opts[0];
            R.setupOwners = P_.normalizeOwners(R.setupN, R.setupOwners);
            R.setupPick = -1;
            renderSetup();
            showPanel("setup");
        } else showPanel("lobby");
    }

    /* ---------- Pasang tombol ---------- */
    const on = (sel, fn) => { const e = q(sel); if (e) e.onclick = fn };
    const bindPlan = (sel, handler) => {
        const el = q(sel);
        if (!el) return;
        el.onclick = (e) => {
            const li = e.target.closest("[data-idx]");
            if (li) handler(+li.dataset.idx);
        };
        el.onkeydown = (e) => {
            if (e.key !== "Enter" && e.key !== " ") return;
            const li = e.target.closest("[data-idx]");
            if (li) {
                e.preventDefault();
                handler(+li.dataset.idx);
            }
        };
    };

    on("#btnInvite", open);
    on("#rpClose", hidePanel);
    on("#rsCreate", createRoom);
    on("#roomStart", start);
    on("#roomEnd", () => { closeRoom("end"); toast("Room diakhiri") });
    on("#roomChange", () => { closeRoom("end"); open() });
    on("#roomCopy", async () => {
        try { await navigator.clipboard.writeText(q("#roomLink").value); toast("Link disalin") } catch { q("#roomLink").select(); toast("Tekan Ctrl+C untuk menyalin") }
    });
    on("#chatFab", () => toggleChat(true));
    on("#chatClose", () => toggleChat(false));
    on("#roomChat", () => { hidePanel(); toggleChat(true) });
    on("#roomPickTpl", () => { location.hash = "#/template"; });
    on("#rlSwapAccept", () => resolveSwapRequest(true));
    on("#rlSwapReject", () => resolveSwapRequest(false));
    on("#swapBannerAccept", () => resolveSwapRequest(true));
    on("#swapBannerReject", () => resolveSwapRequest(false));
    bindPlan("#rsPlan", pickSetupSlot);
    bindPlan("#rlPlan", pickRoomSlot);
    bindPlan("#roomSwapPlan", pickRoomSlot);

    q("#rsChips").onclick = (e) => {
        const b = e.target.closest("[data-n]");
        if (b) {
            R.setupN = +b.dataset.n;
            R.setupPick = -1;
            const opts = P_.LAYOUTS_FOR[P_.photosFor(R.setupN)] || [];
            if (!opts.includes(R.setupLay)) R.setupLay = opts[0];
            renderSetup();
        }
    };
    q("#rsLays").onclick = (e) => {
        const b = e.target.closest("[data-lay]");
        if (b) { R.setupLay = b.dataset.lay; renderSetup(); }
    };
    q("#chatForm").onsubmit = (e) => {
        e.preventDefault();
        const i = q("#chatInput"), text = P_.clean(i.value, 200);
        if (!text || R.phase === "off") return;
        i.value = "";
        addChat({ who: "host", name: hostName(), text });
    };
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            if (R.chatOpen) toggleChat(false);
            else if (R.pick >= 0) { R.pick = -1; renderLobby(); refresh(); }
            else if (R.setupPick >= 0) { R.setupPick = -1; renderSetup(); }
        }
    });

    /* ---------- Peringatan orientasi kamera harus landscape (sisi pengundang) ---------- */
    let lastHostVert = false;
    function isHostVertical() {
        if (R.phase === "off" || R.phase === "done") return false;
        const v = q("#video");
        const streamPortrait = v && v.videoWidth > 0 && v.videoHeight > 0 && v.videoHeight > v.videoWidth;
        const screenPortrait =
            (window.innerWidth > 0 && window.innerHeight > 0 && window.innerHeight > window.innerWidth) ||
            (typeof screen !== "undefined" && screen.orientation && typeof screen.orientation.type === "string" && screen.orientation.type.startsWith("portrait") && window.innerHeight > window.innerWidth);
        return Boolean(streamPortrait || screenPortrait);
    }
    function checkOrientation(forceToast = false) {
        const vert = isHostVertical();
        const warnEl = q("#hostOrientWarn");
        if (warnEl) warnEl.hidden = !vert;
        if (vert && (!lastHostVert || forceToast)) {
            toast("⚠️ Posisi kamera harus landscape! Putar perangkat ke posisi horizontal (miring).");
        } else if (!vert && lastHostVert && R.phase !== "off") {
            toast("✓ Posisi kamera sudah landscape");
        }
        lastHostVert = vert;
        return !vert;
    }
    window.addEventListener("resize", () => checkOrientation(false));
    window.addEventListener("orientationchange", () => setTimeout(() => checkOrientation(true), 150));

    refresh();
    if (new URLSearchParams(location.search).get("bersama") === "1") {
        history.replaceState(null, "", location.pathname + (location.hash || "#/setup"));
        setTimeout(open, 80);
    }
    return { active: () => R.phase !== "off", phase: () => R.phase, open, refresh, guardShoot, shootFriend, onRoute, onRender, checkOrientation, close: closeRoom, state: R };
})();