/* [REVISI CEPAT] Kartu ringkasan: loadSummary() | Tabel pengguna: loadUsers() | Filter/urutan: #adFilter
   TWINKLE CAM — Panel Admin (HANYA BACA). Hanya menampilkan JUMLAH foto per pengguna. Data: api/admin.php (dicek role admin di server). */
(() => {
    const $ = (s) => document.querySelector(s);
    const el = (tag, cls, text) => {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    };
    const fmt = (v, withTime) => {
        const d = v ? new Date(String(v).replace(" ", "T")) : null;
        if (!d || isNaN(d)) return "—";
        return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}) });
    };
    const NAMA = { bronze: "Bronze", silver: "Silver", gold: "Gold", platinum: "Platinum" };

    async function get(params) {
        const token = (TC.auth.user() || {}).token;
        const res = await fetch(TC.api("admin") + "?" + new URLSearchParams(params), {
            credentials: "same-origin",
            headers: token ? { Authorization: "Bearer " + token } : {},
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error || "Gagal memuat data");
        return json;
    }

    async function loadSummary() {
        const s = await get({ action: "ringkasan" });
        const box = $("#adCards");
        box.textContent = "";
        const card = (label, value, extra) => {
            const c = el("div", "ad-card");
            c.append(el("b", "", String(value)), el("span", "", label));
            if (extra) c.append(extra);
            box.append(c);
        };
        card("Pengguna terdaftar", s.pengguna);
        card("Total foto tersimpan", s.foto);
        card("Aktif 7 hari terakhir", s.aktif_7_hari);
        card("Member berbayar", s.member_berbayar);
        const tiers = el("div", "ad-card ad-card--tiers");
        tiers.append(el("span", "", "Pengguna per paket"));
        const row = el("div", "ad-tiers");
        s.per_paket.forEach((p) => {
            const t = el("span", "tier-badge tier-badge--" + p.kode, p.nama + " · " + p.jumlah);
            row.append(t);
        });
        tiers.append(row);
        box.append(tiers);
    }

    let page = 1;
    let total = 0;
    const PER = 20;
    let timer = null;

    function row(u, rank) {
        const r = el("div", "ad-row");
        r.setAttribute("role", "row");
        const who = el("span", "ad-who");
        who.dataset.label = "Pengguna";
        who.append(el("b", "", rank + ". " + u.nama + (u.role === "admin" ? " (admin)" : "")), el("small", "", u.email + " · " + (u.provider === "google" ? "Google" : "Email")));
        const paket = el("span", "");
        paket.dataset.label = "Paket";
        paket.append(el("span", "tier-badge tier-badge--" + u.paket, NAMA[u.paket] || u.paket));
        if (u.paket_berakhir) paket.append(el("small", "", "s/d " + fmt(u.paket_berakhir)));
        const foto = el("span", "num", String(u.jumlah_foto));
        foto.dataset.label = "Total foto";
        const bulan = el("span", "num", String(u.foto_bulan_ini));
        bulan.dataset.label = "Bulan ini";
        const last = el("span", "", fmt(u.terakhir_foto));
        last.dataset.label = "Terakhir aktif";
        const join = el("span", "", fmt(u.bergabung));
        join.dataset.label = "Bergabung";
        r.append(who, paket, foto, bulan, last, join);
        return r;
    }

    async function loadUsers() {
        $("#adError").textContent = "";
        try {
            const r = await get({
                action: "pengguna",
                q: $("#adQ").value.trim(),
                paket: $("#adPaket").value,
                sort: $("#adSort").value,
                dir: $("#adSort").value === "nama" ? "asc" : "desc",
                halaman: page,
                per: PER,
            });
            total = r.total;
            const body = $("#adBody");
            body.textContent = "";
            r.items.forEach((u, i) => body.append(row(u, (r.halaman - 1) * PER + i + 1)));
            $("#adEmpty").hidden = r.items.length > 0;
            $("#adTable").hidden = r.items.length === 0;
            const pages = Math.max(1, Math.ceil(total / PER));
            $("#adPage").textContent = "Halaman " + page + " dari " + pages + " · " + total + " pengguna";
            $("#adPrev").disabled = page <= 1;
            $("#adNext").disabled = page >= pages;
        } catch (e) {
            $("#adError").textContent = e.message;
        }
    }

    const reload = () => {
        page = 1;
        loadUsers();
    };
    $("#adFilter").addEventListener("submit", (e) => (e.preventDefault(), reload()));
    $("#adQ").addEventListener("input", () => (clearTimeout(timer), (timer = setTimeout(reload, 300))));
    $("#adPaket").addEventListener("change", reload);
    $("#adSort").addEventListener("change", reload);
    $("#adPrev").addEventListener("click", () => (page--, loadUsers()));
    $("#adNext").addEventListener("click", () => (page++, loadUsers()));

    loadSummary().catch((e) => ($("#adError").textContent = e.message));
    loadUsers();
})();
