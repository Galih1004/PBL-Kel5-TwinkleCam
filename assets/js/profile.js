/* [REVISI CEPAT] Kartu profil: renderHead() | Koleksi per tata letak: renderBoards() | Grid foto: renderGrid() | Membership: renderPlans()
   TWINKLE CAM — Profil (khusus login): riwayat foto + membership Bronze/Silver/Gold/Platinum. Data: api/profil.php dan albumdb.js */
(() => {
    const $ = (s) => document.querySelector(s);
    const rupiah = (n) => (n ? "Rp" + n.toLocaleString("id-ID") + "/bulan" : "Gratis");
    const fmtDate = (v, opt = { day: "numeric", month: "short", year: "numeric" }) => {
        const d = v ? new Date(typeof v === "number" ? v : String(v).replace(" ", "T")) : null;
        return d && !isNaN(d) ? d.toLocaleDateString("id-ID", opt) : "—";
    };
    /* Buat elemen dengan teks aman (tanpa innerHTML) */
    const el = (tag, cls, text) => {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    };

    if (!TC.auth.isLoggedIn()) {
        $("#locked").hidden = false;
        TC.requireLogin({ next: "profil" });
        return;
    }

    let data = null;
    let photos = [];
    let activeBoard = ""; // "" = semua foto

    async function api(body) {
        const token = (TC.auth.user() || {}).token;
        const res = await fetch(TC.api("profil"), {
            method: body ? "POST" : "GET",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) },
            body: body ? JSON.stringify(body) : undefined,
        });
        const json = await res.json().catch(() => ({}));
        if (res.status === 401) {
            $("#profil").hidden = true;
            $("#locked").hidden = false;
            throw new Error("Sesi berakhir, silakan login lagi.");
        }
        if (!res.ok) throw new Error(json.error || "Terjadi kesalahan");
        return json;
    }

    /* Simpan role terbaru ke localStorage supaya menu Admin muncul/hilang sesuai database */
    function syncRole(role) {
        try {
            const u = JSON.parse(localStorage.getItem("twinkle_user") || "null");
            if (u && u.role !== role) {
                u.role = role;
                localStorage.setItem("twinkle_user", JSON.stringify(u));
            }
        } catch {}
    }

    function renderHead() {
        const u = data.user;
        const av = $("#pfAvatar");
        av.textContent = "";
        if (u.foto && /^https:\/\//.test(u.foto)) {
            const img = new Image();
            img.alt = "";
            img.referrerPolicy = "no-referrer";
            img.src = u.foto;
            img.onerror = () => ((av.textContent = (u.nama || "?").trim().charAt(0).toUpperCase()), img.remove());
            av.append(img);
        } else av.textContent = (u.nama || "?").trim().charAt(0).toUpperCase();
        $("#pfName").textContent = u.nama;
        $("#pfMail").textContent = u.email;
        const tier = $("#pfTier");
        tier.textContent = data.paket_aktif.nama;
        tier.className = "tier-badge tier-badge--" + data.paket_aktif.kode;
        $("#pfSince").textContent = "Bergabung " + fmtDate(u.bergabung);
        $("#pfAdmin").hidden = u.role !== "admin";

        const use = data.pemakaian;
        $("#stTotal").textContent = use.foto;
        $("#stMonth").textContent = use.bulan_ini;
        $("#stQuota").textContent = use.kuota == null ? use.foto + " / ∞" : use.foto + " / " + use.kuota;
        $("#stQuotaLabel").textContent = "Kapasitas album (" + data.paket_aktif.nama + ")";
        $("#stBar").style.width = (use.kuota == null ? 6 : Math.min(100, (use.foto / use.kuota) * 100)) + "%";
        $("#stBar").parentElement.classList.toggle("is-full", use.kuota != null && use.foto >= use.kuota);
    }

    /* ---------- Riwayat foto ---------- */
    function groups() {
        const m = new Map();
        photos.forEach((p) => {
            const k = p.lay || p.layout || "strip";
            if (!m.has(k)) m.set(k, []);
            m.get(k).push(p);
        });
        return [...m.entries()];
    }

    function board(key, title, items) {
        const b = el("button", "board" + (activeBoard === key ? " is-active" : ""));
        b.type = "button";
        b.setAttribute("aria-pressed", String(activeBoard === key));
        const cover = el("span", "board__cover board__cover--" + Math.min(3, items.length));
        items.slice(0, 3).forEach((p) => {
            const i = new Image();
            i.alt = "";
            i.loading = "lazy";
            i.src = p.thumb || p.photo;
            cover.append(i);
        });
        if (!items.length) cover.append(el("span", "board__ph", "Kosong"));
        b.append(cover, el("span", "board__title", title));
        const last = items.length ? fmtDate(Math.max(...items.map((x) => x.t))) : "";
        b.append(el("span", "board__meta", items.length + " foto" + (last ? " · " + last : "")));
        b.addEventListener("click", () => {
            activeBoard = activeBoard === key ? "" : key;
            renderBoards();
            renderGrid();
        });
        return b;
    }

    function renderBoards() {
        const box = $("#boards");
        box.textContent = "";
        if (!photos.length) return;
        box.append(board("", "Semua foto", photos));
        groups().forEach(([k, items]) => box.append(board(k, k, items)));
        // Papan "Semua foto" aktif bila tidak ada filter
        box.firstChild.classList.toggle("is-active", activeBoard === "");
        box.firstChild.setAttribute("aria-pressed", String(activeBoard === ""));
    }

    function renderGrid() {
        const g = $("#pfGrid");
        g.textContent = "";
        const list = activeBoard ? photos.filter((p) => (p.lay || p.layout || "strip") === activeBoard) : photos;
        $("#pfEmpty").hidden = photos.length > 0;
        $("#gridTitle").hidden = !photos.length;
        $("#gridTitle").textContent = activeBoard ? activeBoard + " · " + list.length + " foto" : "Semua foto · " + list.length;
        list.forEach((m) => {
            const d = fmtDate(m.t);
            const sisa = typeof m.daysLeft === "number" ? m.daysLeft : Math.max(0, Math.ceil(((m.t + 14 * 86400000) - Date.now()) / 86400000));
            const b = el("button", "album-item");
            b.type = "button";
            const img = new Image();
            img.alt = "Strip foto " + d;
            img.loading = "lazy";
            img.src = m.thumb || m.photo;
            b.append(
                img,
                el("span", "", d + " · " + (m.lay || "strip") + (m.gif ? " · live photo" : "")),
                el("small", "album-exp", sisa > 0 ? "Tersimpan " + sisa + " hari lagi" : "Hari terakhir sebelum disembunyikan"),
            );
            b.addEventListener("click", () => openViewer(m));
            g.append(b);
        });
    }

    let current = null;
    function openViewer(m) {
        current = m;
        $("#pfImg").src = m.photo || m.thumb;
        $("#pfViewer").showModal();
    }
    $("#pfSave").addEventListener("click", () => {
        if (!current) return;
        const a = document.createElement("a");
        a.href = current.photo || current.thumb;
        a.download = "twinkle-cam.png";
        document.body.append(a);
        a.click();
        a.remove();
    });
    $("#pfClose").addEventListener("click", () => $("#pfViewer").close());
    $("#pfViewer").addEventListener("click", (e) => {
        if (e.target === $("#pfViewer")) $("#pfViewer").close();
    });

    /* ---------- Membership ---------- */
    function renderPlans() {
        const cur = data.paket_aktif;
        const now = $("#planNow");
        now.textContent = "";
        now.append(el("span", "tier-badge tier-badge--" + cur.kode, cur.nama));
        now.append(
            el(
                "p",
                "",
                cur.kode === "bronze"
                    ? "Kamu memakai paket Bronze (gratis). Upgrade untuk kapasitas album lebih besar."
                    : "Paket " + cur.nama + " aktif sampai " + fmtDate(cur.berakhir) + ".",
            ),
        );

        const box = $("#plans");
        box.textContent = "";
        data.paket.forEach((p) => {
            const card = el("article", "plan plan--" + p.kode + (p.kode === cur.kode ? " is-current" : ""));
            card.append(el("span", "tier-badge tier-badge--" + p.kode, p.nama));
            card.append(el("p", "plan__price", rupiah(p.harga_bulanan)));
            card.append(
                el("p", "plan__quota", p.kuota_album == null ? "Album tanpa batas" : "Album " + p.kuota_album + " foto"),
            );
            const ul = el("ul", "plan__list");
            p.fitur.forEach((f) => ul.append(el("li", "", f)));
            card.append(ul);
            const isCur = p.kode === cur.kode;
            const label = isCur
                ? "Paket aktif"
                : p.tingkat > cur.tingkat
                  ? "Pilih " + p.nama
                  : p.kode === "bronze"
                    ? "Kembali ke Bronze"
                    : "Turun ke " + p.nama;
            const btn = el("button", "btn " + (p.tingkat > cur.tingkat ? "btn--cta" : "btn--outline") + " btn--block", label);
            btn.type = "button";
            btn.disabled = isCur;
            btn.addEventListener("click", () => choose(p));
            card.append(btn);
            box.append(card);
        });
    }

    function choose(p) {
        const down = p.kode === "bronze";
        TC.openModal({
            icon: down ? "↩️" : "💎",
            title: down ? "Kembali ke Bronze?" : "Pilih paket " + p.nama + "?",
            text: down
                ? "Langganan berbayarmu dibatalkan. Foto yang sudah tersimpan tetap ada, tetapi kamu tidak bisa menyimpan foto baru jika album melebihi kapasitas Bronze."
                : "Mode simulasi: pembayaran belum tersambung, paket aktif 30 hari setelah kamu konfirmasi (" + rupiah(p.harga_bulanan) + ").",
            actions: [
                {
                    label: "Konfirmasi",
                    variant: "cta",
                    onClick: async (dlg) => {
                        try {
                            data = await api({ action: "subscribe", paket: p.kode });
                            renderHead();
                            renderPlans();
                            TC.toast("Paket sekarang: " + data.paket_aktif.nama);
                        } catch (e) {
                            TC.toast(e.message);
                        }
                        dlg.close();
                    },
                },
                { label: "Batal" },
            ],
        });
    }

    /* ---------- Tab ---------- */
    function showTab(name) {
        const foto = name === "foto";
        $("#tabFoto").hidden = !foto;
        $("#tabMember").hidden = foto;
        $("#tabBtnFoto").setAttribute("aria-pressed", String(foto));
        $("#tabBtnMember").setAttribute("aria-pressed", String(!foto));
        try {
            history.replaceState(null, "", foto ? location.pathname : "#membership");
        } catch {}
    }
    $("#tabBtnFoto").addEventListener("click", () => showTab("foto"));
    $("#tabBtnMember").addEventListener("click", () => showTab("member"));

    (async () => {
        try {
            data = await api();
            syncRole(data.user.role);
            $("#profil").hidden = false;
            renderHead();
            renderPlans();
            if (location.hash === "#membership") showTab("member");
            try {
                photos = await TCDB.list();
            } catch {
                TC.toast("Riwayat foto belum bisa dimuat");
            }
            renderBoards();
            renderGrid();
        } catch (e) {
            TC.toast(e.message);
        }
    })();
})();
