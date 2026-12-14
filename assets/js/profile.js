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

    const resolveFotoUrl = (u) => {
        if (!u || typeof u !== "string") return "";
        if (/^\/?assets\//.test(u)) return TC.ROOT + u.replace(/^\//, "");
        if (/^https?:\/\//i.test(u) || /^data:image\//i.test(u)) return u;
        return "";
    };

    function renderAvatarEl(container, fotoUrl, nama) {
        if (!container) return;
        container.textContent = "";
        const initial = (nama || "?").trim().charAt(0).toUpperCase() || "?";
        const src = resolveFotoUrl(fotoUrl);
        if (src) {
            const img = new Image();
            img.alt = "";
            img.referrerPolicy = "no-referrer";
            img.src = src;
            img.onerror = () => {
                container.textContent = initial;
                img.remove();
            };
            container.append(img);
        } else {
            container.textContent = initial;
        }
    }

    /* Sinkronkan data user terbaru ke localStorage & header */
    function syncUserCache(user) {
        try {
            const u = JSON.parse(localStorage.getItem("twinkle_user") || "null") || {};
            u.id_pengguna = user.id_pengguna;
            u.name = user.nama;
            u.email = user.email;
            u.picture = user.foto || "";
            u.no_hp = user.no_hp || "";
            u.role = user.role;
            localStorage.setItem("twinkle_user", JSON.stringify(u));
            if (window.TC_PHP_USER) {
                window.TC_PHP_USER = { ...window.TC_PHP_USER, ...u };
            }
        } catch {}

        const navWho = $("#profileWho");
        if (navWho) navWho.textContent = user.nama || user.email || "";
        const navAvatar = $("#profileAvatar");
        if (navAvatar) renderAvatarEl(navAvatar, user.foto || "", user.nama || user.email || "?");
    }

    function renderHead() {
        const u = data.user;
        renderAvatarEl($("#pfAvatar"), u.foto, u.nama);
        $("#pfName").textContent = u.nama;
        $("#pfMail").textContent = u.email;
        const phoneEl = $("#pfPhone");
        if (phoneEl) {
            const hp = (u.no_hp || "").trim();
            phoneEl.textContent = hp ? "📱 " + hp : "📱 Nomor HP belum diatur";
            phoneEl.classList.toggle("is-empty", !hp);
        }
        const tier = $("#pfTier");
        tier.textContent = data.paket_aktif.nama;
        tier.className = "tier-badge tier-badge--" + data.paket_aktif.kode;
        $("#pfSince").textContent = "Bergabung " + fmtDate(u.bergabung);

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
                data.user.role === "admin"
                    ? "Akun admin otomatis memakai paket Platinum, tanpa batas waktu dan tanpa pembayaran."
                    : cur.kode === "bronze"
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
                if (data.user.role === "admin") {
                /* Admin otomatis Platinum: tidak ada tombol beli/turun paket */
                card.append(el("p", "plan__note", isCur ? "Paket admin (otomatis)" : ""));
                box.append(card);
                return;
            }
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

    /* ---------- Pembayaran QRIS (Midtrans) ---------- */
    async function bayarApi(body, query) {
        const token = (TC.auth.user() || {}).token;
        const res = await fetch(TC.api("bayar") + (query || ""), {
            method: body ? "POST" : "GET",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) },
            body: body ? JSON.stringify(body) : undefined,
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error || "Terjadi kesalahan");
        return json.pembayaran || json;
    }

    function drawQr(holder, text) {
        holder.textContent = "";
        if (typeof qrcode !== "function") {
            holder.append(el("p", "pay__err", "Library QR belum termuat. Muat ulang halaman."));
            return;
        }
        const qr = qrcode(0, "M");
        qr.addData(text);
        qr.make();
        holder.innerHTML = qr.createSvgTag({ cellSize: 6, margin: 0, scalable: true }); // SVG dibuat library dari data QR
    }

    function openPay(p) {
        const dlg = document.createElement("dialog");
        dlg.className = "modal";
        const box = el("div", "modal__box pay");
        const title = el("h2", "modal__title", "Bayar paket " + p.nama);
        const amount = el("p", "pay__amount", "Rp" + p.harga_bulanan.toLocaleString("id-ID"));
        const qrBox = el("div", "pay__qr");
        const timer = el("p", "pay__timer", "Menyiapkan kode QRIS…");
        const hint = el("p", "pay__hint", "Buka aplikasi e-wallet atau m-banking apa saja, pilih Scan/QRIS, lalu pindai kode di atas. Paket aktif otomatis setelah pembayaran berhasil.");
        const actions = el("div", "modal__actions");
        const closeBtn = el("button", "btn btn--outline", "Tutup");
        closeBtn.type = "button";
        actions.append(closeBtn);
        box.append(title, amount, qrBox, timer, hint, actions);
        dlg.append(box);
        document.body.append(dlg);
        dlg.showModal();

        let order = null,
            sisa = 0,
            stopped = false,
            tickT = null,
            pollT = null;
        const stop = () => {
            stopped = true;
            clearInterval(tickT);
            clearInterval(pollT);
        };
        dlg.addEventListener("close", () => {
            stop();
            dlg.remove();
        });
        closeBtn.addEventListener("click", () => dlg.close());

        const showEnd = (msg, retry) => {
            stop();
            qrBox.textContent = "";
            qrBox.classList.add("is-off");
            timer.textContent = msg;
            hint.hidden = true;
            if (retry) {
                const again = el("button", "btn btn--cta", "Buat QR baru");
                again.type = "button";
                again.addEventListener("click", () => {
                    dlg.close();
                    openPay(p);
                });
                actions.prepend(again);
            }
        };
        const fmt = (s) => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
        const poll = async () => {
            if (stopped || !order) return;
            try {
                const st = await bayarApi(null, "?order_id=" + encodeURIComponent(order));
                if (stopped) return;
                if (st.status === "paid") {
                    stop();
                    data = await api();
                    renderHead();
                    renderPlans();
                    TC.toast("Pembayaran berhasil! Paket sekarang: " + data.paket_aktif.nama);
                    dlg.close();
                } else if (st.status === "expired") showEnd("Kode QR sudah kedaluwarsa.", true);
                else if (st.status === "gagal" || st.status === "batal") showEnd("Pembayaran dibatalkan atau gagal.", true);
                else sisa = st.sisa_detik; // sinkron ulang dengan jam server
            } catch {
                /* koneksi putus sementara: coba lagi di putaran berikutnya */
            }
        };

        (async () => {
            try {
                const st = await bayarApi({ action: "buat", paket: p.kode });
                if (stopped) return;
                order = st.order_id;
                sisa = st.sisa_detik;
                drawQr(qrBox, st.qr_string);
                timer.textContent = "Berlaku " + fmt(sisa);
                tickT = setInterval(() => {
                    sisa = Math.max(0, sisa - 1);
                    timer.textContent = "Berlaku " + fmt(sisa);
                    if (sisa === 0) poll();
                }, 1000);
                pollT = setInterval(poll, 3000);
            } catch (e) {
                showEnd(e.message, false);
            }
        })();
    }

    function choose(p) {
        if (p.kode !== "bronze") return openPay(p);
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


    /* ---------- Edit Profile (Nama, Foto Profil, Nomor HP) ---------- */
    let selectedFotoFile = null;
    let removeFotoFlag = false;

    function openEditModal() {
        if (!data || !data.user) return;
        const u = data.user;
        selectedFotoFile = null;
        removeFotoFlag = false;
        const fileInput = $("#editFotoInput");
        if (fileInput) fileInput.value = "";
        $("#editNama").value = u.nama || "";
        $("#editNoHp").value = u.no_hp || "";
        $("#pfEditError").textContent = "";
        renderAvatarEl($("#editAvatarPreview"), u.foto, u.nama);
        const delBtn = $("#editRemoveFotoBtn");
        if (delBtn) delBtn.hidden = !u.foto;
        $("#pfEditModal").showModal();
    }

    function closeEditModal() {
        const dlg = $("#pfEditModal");
        if (dlg && dlg.open) dlg.close();
    }

    const pfEditBtn = $("#pfEditBtn");
    if (pfEditBtn) pfEditBtn.addEventListener("click", openEditModal);
    const pfEditCancel = $("#pfEditCancel");
    if (pfEditCancel) pfEditCancel.addEventListener("click", closeEditModal);
    const pfEditCloseX = $("#pfEditCloseX");
    if (pfEditCloseX) pfEditCloseX.addEventListener("click", closeEditModal);
    const pfEditModal = $("#pfEditModal");
    if (pfEditModal) {
        pfEditModal.addEventListener("click", (e) => {
            if (e.target === pfEditModal) closeEditModal();
        });
    }

    const triggerFotoPicker = () => {
        const inp = $("#editFotoInput");
        if (inp) inp.click();
    };
    const editAvatarBtn = $("#editAvatarBtn");
    if (editAvatarBtn) editAvatarBtn.addEventListener("click", triggerFotoPicker);
    const editPickFotoBtn = $("#editPickFotoBtn");
    if (editPickFotoBtn) editPickFotoBtn.addEventListener("click", triggerFotoPicker);

    const editFotoInput = $("#editFotoInput");
    if (editFotoInput) {
        editFotoInput.addEventListener("change", () => {
            $("#pfEditError").textContent = "";
            const file = editFotoInput.files && editFotoInput.files[0];
            if (!file) return;
            const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
            if (!allowed.includes(file.type)) {
                $("#pfEditError").textContent = "Format foto harus JPG, PNG, WEBP, atau GIF.";
                editFotoInput.value = "";
                return;
            }
            if (file.size > 5 * 1024 * 1024) {
                $("#pfEditError").textContent = "Ukuran foto maksimal 5 MB.";
                editFotoInput.value = "";
                return;
            }
            selectedFotoFile = file;
            removeFotoFlag = false;
            const reader = new FileReader();
            reader.onload = () => {
                renderAvatarEl($("#editAvatarPreview"), String(reader.result || ""), $("#editNama").value || data.user.nama);
                const delBtn = $("#editRemoveFotoBtn");
                if (delBtn) delBtn.hidden = false;
            };
            reader.readAsDataURL(file);
        });
    }

    const editRemoveFotoBtn = $("#editRemoveFotoBtn");
    if (editRemoveFotoBtn) {
        editRemoveFotoBtn.addEventListener("click", () => {
            selectedFotoFile = null;
            removeFotoFlag = true;
            if (editFotoInput) editFotoInput.value = "";
            renderAvatarEl($("#editAvatarPreview"), "", $("#editNama").value || data.user.nama);
            editRemoveFotoBtn.hidden = true;
        });
    }

    const editNamaInput = $("#editNama");
    if (editNamaInput) {
        editNamaInput.addEventListener("input", () => {
            if (!selectedFotoFile && (removeFotoFlag || !data.user.foto)) {
                renderAvatarEl($("#editAvatarPreview"), "", editNamaInput.value || "?");
            }
        });
    }

    const pfEditForm = $("#pfEditForm");
    if (pfEditForm) {
        pfEditForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const errEl = $("#pfEditError");
            const saveBtn = $("#pfEditSave");
            errEl.textContent = "";

            const nama = $("#editNama").value.trim().replace(/\s+/g, " ");
            const noHp = $("#editNoHp").value.trim();

            if (nama.length < 2 || nama.length > 80) {
                errEl.textContent = "Nama wajib diisi (2–80 karakter).";
                $("#editNama").focus();
                return;
            }
            if (noHp !== "") {
                const digits = (noHp.match(/\d/g) || []).length;
                if (!/^[0-9+\-\s()]{8,25}$/.test(noHp) || digits < 8 || digits > 16) {
                    errEl.textContent = "Nomor HP tidak valid (masukkan 8–16 digit angka).";
                    $("#editNoHp").focus();
                    return;
                }
            }

            const fd = new FormData();
            fd.append("action", "update_profile");
            fd.append("nama", nama);
            fd.append("no_hp", noHp);
            if (selectedFotoFile) {
                fd.append("foto", selectedFotoFile);
            } else if (removeFotoFlag) {
                fd.append("hapus_foto", "1");
            }

            saveBtn.disabled = true;
            saveBtn.textContent = "Menyimpan...";
            try {
                const token = (TC.auth.user() || {}).token;
                const res = await fetch(TC.api("profil"), {
                    method: "POST",
                    credentials: "same-origin",
                    headers: token ? { Authorization: "Bearer " + token } : {},
                    body: fd,
                });
                const json = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(json.error || "Gagal menyimpan profil");

                data = json;
                syncUserCache(data.user);
                renderHead();
                closeEditModal();
                TC.toast("Profil berhasil diperbarui!");
            } catch (err) {
                errEl.textContent = err.message || "Terjadi kesalahan saat menyimpan.";
            } finally {
                saveBtn.disabled = false;
                saveBtn.textContent = "Simpan Perubahan";
            }
        });
    }

    (async () => {
        try {
            data = await api();
            syncUserCache(data.user);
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
