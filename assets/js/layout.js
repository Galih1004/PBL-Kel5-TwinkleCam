/* =========================================================
   JARING PENGAMAN: kalau ada error JavaScript, tampilkan pesan + tombol
   (bukan halaman kosong). Gaya ditulis inline supaya tetap tampil walau CSS gagal.
   ========================================================= */
(() => {
    let shown = false;
    window.addEventListener("error", (e) => {
        if (shown || e.target !== window) return; // abaikan gagal-muat gambar/skrip biasa
        shown = true;
        console.error("[Twinkle Cam] Error halaman:", e.message, e.filename + ":" + e.lineno);
        const root = (document.body && document.body.dataset.root) || "";
        const bar = document.createElement("div");
        bar.setAttribute("role", "alert");
        bar.style.cssText =
            "position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;display:flex;flex-wrap:wrap;align-items:center;gap:10px;" +
            "padding:12px 16px;border-radius:14px;background:#1c1433;color:#fff;border:1px solid #7c3aed;font:500 14px system-ui,sans-serif;" +
            "box-shadow:0 10px 40px rgba(0,0,0,.5)";
        bar.innerHTML =
            '<span style="flex:1;min-width:200px">Ups, halaman ini belum termuat sempurna.</span>' +
            '<a href="" style="color:#fff;font-weight:700">Muat ulang</a>' +
            `<a href="${root}index.php" style="color:#c084fc;font-weight:700">Ke Beranda</a>`;
        (document.body || document.documentElement).append(bar);
    });
})();

(() => {
    const ROOT = document.body.dataset.root || "";

    /* ---------- Peta halaman: satu tempat untuk semua tautan ---------- */
    const PAGES = {
        home: "index.php",
        booth: "menu/photobooth.php",
        bersama: "menu/photobooth.php?bersama=1",
        album: "menu/menu.php",
        profil: "menu/profil.php",
        admin: "menu/admin.php",
        templates: "menu/templates.php",
        join: "menu/gabung.php",
        login: "akun/login.php",
        about: "menu/tentang.php",
        info: "menu/info.php",
    };
    const GATED = new Set(["album", "profil", "admin"]); // halaman yang wajib login
    const hasPage = (key) => Object.prototype.hasOwnProperty.call(PAGES, key);
    const link = (key) => ROOT + PAGES[key];
    const asset = (path) => `${ROOT}assets/${path}`;
    /* Alamat endpoint API (PHP). Relatif ke root, jadi jalan di folder XAMPP maupun php -S */
    const api = (name) => `${ROOT}api/${name}.php`;

    /* ---------- Template / bingkai ----------
       shots : jumlah foto (default 4)
       bg    : gambar latar bingkai (relatif terhadap assets/)          */
    const TEMPLATES = [
        { id: "twinkle", name: "Twinkle", c1: "#7c3aed", c2: "#c084fc", text: "#ffffff" },
        { id: "midnight", name: "Midnight", c1: "#0e0a1a", c2: "#3b1d6e", text: "#ffffff" },
        { id: "cream", name: "Pastel Cream", c1: "#f5eeff", c2: "#e2d0ff", text: "#1c1433" },
        { id: "sunny", name: "Sunny Star", c1: "#fde68a", c2: "#f0abfc", text: "#1c1433" },
        {
            id: "selfie",
            name: "Selfie Besties",
            shots: 3,
            bg: "images/foto_selfiecontoh1.jpg",
            c1: "#7c3aed",
            c2: "#d946ef",
            text: "#ffffff",
            isNew: true,
        },
    ];

    /* Nilai CSS `background` untuk sebuah template */
    const swatch = (t) =>
        t.bg ? `url('${asset(t.bg)}') center/cover` : `linear-gradient(135deg, ${t.c1}, ${t.c2})`;

    /* ---------- Penyimpanan (localStorage aman-error) ---------- */
    const store = {
        get(key, fallback) {
            try {
                return JSON.parse(localStorage.getItem(key)) ?? fallback;
            } catch {
                return fallback;
            }
        },
        set(key, value) {
            try {
                localStorage.setItem(key, JSON.stringify(value));
                return true;
            } catch {
                return false;
            }
        },
    };

    /* ---------- Auth (sinkron dengan session PHP & token JWT) ---------- */
    const auth = {
        user: () => {
            const local = store.get("twinkle_user", null);
            const phpUser = window.TC_PHP_USER || null;
            if (local && local.email) {
                if (!local.token) {
                    try {
                        const tok = localStorage.getItem("twinkle_token");
                        if (tok) local.token = tok;
                    } catch {}
                }
                return local;
            }
            if (phpUser && phpUser.email) {
                let tok = "";
                try {
                    tok = localStorage.getItem("twinkle_token") || "";
                } catch {}
                return { ...phpUser, token: tok };
            }
            return null;
        },
        login(u) {
            store.set("twinkle_user", u);
            if (u && u.token) {
                try {
                    localStorage.setItem("twinkle_token", u.token);
                } catch {}
            }
        },
        isLoggedIn: () => auth.user() !== null,
        albumKey: () => `twinkle_albums_${auth.user()?.email ?? "guest"}`,
        logout() {
            try {
                localStorage.removeItem("twinkle_user");
                localStorage.removeItem("twinkle_token");
            } catch {}
            window.location.href = ROOT + "akun/logout.php";
        },
    };

    /* ---------- Toast ---------- */
    function toast(message) {
        document.querySelectorAll(".toast").forEach((t) => t.remove());
        const el = document.createElement("div");
        el.className = "toast";
        el.textContent = message;
        el.setAttribute("role", "status");
        document.body.append(el);
        setTimeout(() => el.remove(), 2800);
    }

    /* ---------- Modal / pop-up ---------- */
    function openModal({ icon = "✨", title, text, actions = [] }) {
        const dlg = document.createElement("dialog");
        dlg.className = "modal";
        dlg.setAttribute("aria-labelledby", "modalTitle");
        dlg.innerHTML = `
            <div class="modal__box">
                <div class="modal__icon" aria-hidden="true"></div>
                <h2 class="modal__title" id="modalTitle"></h2>
                <p class="modal__text"></p>
                <div class="modal__actions"></div>
            </div>`;
        dlg.querySelector(".modal__icon").textContent = icon;
        dlg.querySelector(".modal__title").textContent = title;
        dlg.querySelector(".modal__text").textContent = text;

        const actionBox = dlg.querySelector(".modal__actions");
        actions.forEach(({ label, href, variant = "ghost", onClick }) => {
            const el = document.createElement(href ? "a" : "button");
            el.className = `btn ${variant === "cta" ? "btn--cta" : "btn--outline"}`;
            el.textContent = label;
            if (href) el.href = href;
            else {
                el.type = "button";
                el.addEventListener("click", () => (onClick ? onClick(dlg) : dlg.close()));
            }
            actionBox.append(el);
        });

        dlg.addEventListener("click", (e) => {
            if (e.target === dlg) dlg.close();
        });
        dlg.addEventListener("close", () => dlg.remove());
        document.body.append(dlg);
        dlg.showModal();
        return dlg;
    }

    /* Pop-up "harus login". `next` = kunci halaman tujuan setelah login */
    function requireLogin({
        title = "Eits, login dulu ya!",
        text = "Anda harus login terlebih dahulu untuk melihat fitur ini",
        next,
    } = {}) {
        const href = link("login") + (next && hasPage(next) ? `?next=${next}` : "");
        return openModal({
            icon: "🔒",
            title,
            text,
            actions: [{ label: "Login / Sign Up", href, variant: "cta" }, { label: "Nanti dulu" }],
        });
    }

    window.TC = {
        ROOT,
        TEMPLATES,
        store,
        auth,
        toast,
        link,
        asset,
        api,
        hasPage,
        swatch,
        openModal,
        requireLogin,
    };

    /* ---------- Header ---------- */

    const currentFile = location.pathname.split("/").pop() || "index.php";
    const user = auth.user();
    const gate = (key) => (GATED.has(key) ? ` data-requires-login="${key}"` : "");

    /* Profil dan Admin tidak lagi di bar menu: ada di kapsul Profile (Lihat Detail; Admin hanya untuk role admin, server tetap memeriksa) */
    const navItems = [
        ["home", "Beranda"],
        ["bersama", "Foto bersama Teman"],
        ["album", "Riwayat Album"],
        ["templates", "Templates"],
    ];

    const isBooth = currentFile === "photobooth.php" || currentFile === "photobooth";
    const isJoinMode = new URLSearchParams(location.search).get("bersama") === "1";
    const navLinks = navItems
        .map(([key, label]) => {
            const targetFile = PAGES[key].split("/").pop().split("?")[0].split("#")[0];
            const active =
                key === "bersama"
                    ? isBooth && isJoinMode
                    : targetFile === currentFile || targetFile.replace(".php", "") === currentFile;
            return `<a href="${link(key)}" class="nav__link${active ? " is-active" : ""}"${gate(key)}>${label}</a>`;
        })
        .join("");

    document.getElementById("site-header").innerHTML = `
        <a href="${link("home")}" class="brand" aria-label="Twinkle Cam, ke Beranda">
            <img src="${asset("images/logo.jpg")}" alt="" width="40" height="40" class="brand__logo">
            <span class="brand__name">Twinkle Cam</span>
        </a>
        <nav class="nav" id="nav" aria-label="Navigasi utama">${navLinks}</nav>
        <div class="header__right">
            <button class="theme-toggle" id="themeToggle" type="button" aria-label="Mode terang" aria-pressed="false">
                <svg class="icon-moon" viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
                <svg class="icon-sun" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
            </button>
            ${isBooth ? "" : `<a href="${link("booth")}" class="btn btn--cta btn--sm header__cta">Mulai foto</a>`}
            ${
                user
                    ? `<div class="profile-menu" id="profileMenu">
                <button class="profile-btn" id="profileBtn" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="profilePop">
                    <span class="avatar" id="profileAvatar" aria-hidden="true"></span>
                    <span class="profile-btn__label">Profile</span>
                    <svg class="profile-btn__chev" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
                </button>
                <div class="profile-pop" id="profilePop" role="menu" hidden>
                    <p class="profile-pop__who" id="profileWho"></p>
                    <a role="menuitem" class="profile-pop__item" href="${link("profil")}" data-requires-login="profil">Lihat Detail</a>
                    ${user.role === "admin" ? `<a role="menuitem" class="profile-pop__item" href="${link("admin")}" data-requires-login="admin">Admin</a>` : ""}
                    <button role="menuitem" class="profile-pop__item is-danger" id="logout" type="button">Logout</button>
                </div>
            </div>`
                    : `<a href="${link("login")}" class="btn btn--outline">Login / Sign Up</a>`
            }
            <button class="menu-toggle" id="menuToggle" type="button" aria-label="Buka menu" aria-expanded="false" aria-controls="nav"><span></span><span></span><span></span></button>
        </div>`;

    if (user) {
        const logoutBtn = document.getElementById("logout");
        logoutBtn.addEventListener("click", () => {
            auth.logout();
        });

        /* Kapsul Profile: foto profil (atau huruf awal nama bila tidak ada foto) + menu Lihat Detail / Logout */
        const avatar = document.getElementById("profileAvatar");
        const initial = (user.name || user.email || "?").trim().charAt(0).toUpperCase();
        const showInitial = () => {
            avatar.textContent = initial;
        };
        const picUrl =
            user.picture && /^\/?assets\//.test(user.picture)
                ? ROOT + user.picture.replace(/^\//, "")
                : user.picture;
        if (picUrl && (/^https?:\/\//i.test(picUrl) || /^\/?assets\//.test(user.picture))) {
            const img = new Image();
            img.alt = "";
            img.referrerPolicy = "no-referrer"; // foto Google tidak mau tampil bila referrer dikirim
            img.onerror = showInitial;
            img.src = picUrl;
            avatar.appendChild(img);
        } else {
            showInitial();
        }
        document.getElementById("profileWho").textContent = user.name || user.email || "";

        const pBtn = document.getElementById("profileBtn");
        const pPop = document.getElementById("profilePop");
        const setPop = (open) => {
            pPop.hidden = !open;
            pBtn.setAttribute("aria-expanded", String(open));
        };
        pBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            setPop(pPop.hidden);
        });
        document.addEventListener("click", (e) => {
            if (!pPop.hidden && !e.target.closest("#profileMenu")) setPop(false);
        });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && !pPop.hidden) {
                setPop(false);
                pBtn.focus();
            }
        });
    }

    /* Menu mobile */
    const nav = document.getElementById("nav");
    const menuToggle = document.getElementById("menuToggle");
    menuToggle.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", nav.classList.toggle("is-open"));
    });

    /* Ganti tema (gelap / terang) */
    const root = document.documentElement;
    const themeBtn = document.getElementById("themeToggle");
    const syncTheme = () => themeBtn.setAttribute("aria-pressed", root.dataset.theme === "light");
    themeBtn.addEventListener("click", () => {
        root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
        try {
            localStorage.setItem("twinkle_theme", root.dataset.theme);
        } catch {}
        syncTheme();
    });
    syncTheme();

    /* ---------- Footer: brand + 4 kolom tautan (Platform, Solusi, Bantuan, Legal) ---------- */
    const fLink = (href, label, extra = "") => `<a href="${href}"${extra}>${label}</a>`;
    const col = (title, items) =>
        `<div class="footer__col"><h4 class="footer__title">${title}</h4><ul>${items
            .map((i) => `<li>${i}</li>`)
            .join("")}</ul></div>`;
    const infoLink = (hash, label) => fLink(`${link("info")}#${hash}`, label);

    const footerPlatform = [
        fLink(link("home"), "Beranda"),
        fLink(link("about"), "Tentang Kami"),
        fLink(link("booth"), "Photobooth"),
        fLink(link("bersama"), "Foto bersama Teman"),
        fLink(link("album"), "Riwayat Album", gate("album")),
        fLink(link("templates"), "Templates"),
    ];
    const footerSolusi = [
        "Photobooth Online",
        "Photobooth di Laptop",
        "Photobooth di HP",
        "Photobooth Tablet",
        "Photobooth iPad",
        "Webcam Filter Lucu",
        "Foto Webcam Online",
    ].map((t) => fLink(link("booth"), t));
    const footerBantuan = [infoLink("faq", "FAQ"), infoLink("kontak", "Kontak")];
    const footerLegal = [
        infoLink("privasi", "Kebijakan Privasi"),
        infoLink("syarat", "Syarat &amp; Ketentuan"),
        infoLink("pedoman", "Pedoman Komunitas"),
        infoLink("disclaimer", "Disclaimer"),
    ];
    const footerAuth = auth.isLoggedIn()
        ? fLink(link("profil"), "Profil")
        : `${fLink(link("login"), "Masuk")}${fLink(link("login") + "?mode=daftar", "Daftar")}`;

    const IG_ICON =
        '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/></svg>';
    const TT_ICON =
        '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M19.6 6.9a4.7 4.7 0 0 1-3.6-4.1V2h-3.4v13.4a2.8 2.8 0 1 1-2-2.7V9.2a6.2 6.2 0 1 0 5.4 6.2V9a8 8 0 0 0 3.6 1z"/></svg>';

    document.getElementById("site-footer").innerHTML = `
        <div class="footer__top">
            <div class="footer__about">
                <a href="${link("home")}" class="footer__brand">Twinkle Cam</a>
                <p>Tangkap setiap senyum dan momen berharga bareng bestie dengan photobooth online gratis. Tanpa antre, tanpa aplikasi, hasil instan.</p>
            </div>
            <nav class="footer__cols" aria-label="Tautan footer">
                <div class="footer__col">
                    <h4 class="footer__title">Platform</h4>
                    <ul>${footerPlatform.map((i) => `<li>${i}</li>`).join("")}</ul>
                    <div class="footer__auth">${footerAuth}</div>
                </div>
                ${col("Solusi", footerSolusi)}
                ${col("Bantuan", footerBantuan)}
                ${col("Legal", footerLegal)}
            </nav>
        </div>
        <div class="footer__bottom">
            <span>© ${new Date().getFullYear()} Twinkle Cam. All rights reserved. • Tangkap Momen, Simpan Kenangan.</span>
            <div class="footer__social">
                <a href="mailto:halo@twinklecam.example" class="footer__mail">halo@twinklecam.example</a>
                <a href="https://instagram.com/twinklecam.id" target="_blank" rel="noopener" aria-label="Instagram Twinkle Cam" class="footer__ico">${IG_ICON}</a>
                <a href="https://tiktok.com/@twinklecam.id" target="_blank" rel="noopener" aria-label="TikTok Twinkle Cam" class="footer__ico">${TT_ICON}</a>
            </div>
        </div>`;

    /* PWA: bisa dipasang dan  (butuh HTTPS ) */
    if ("serviceWorker" in navigator && isSecureContext)
        addEventListener("load", () => navigator.serviceWorker.register(ROOT + "sw.js").catch(() => {}));

    /* ---------- Fitur khusus login: kunci tautan untuk guest ---------- */
    const LOCK_ICON =
        '<svg class="lock-ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

    if (!auth.isLoggedIn()) {
        document.querySelectorAll("[data-requires-login]").forEach((el) => {
            el.classList.add("is-locked");
            el.setAttribute("aria-disabled", "true");
            el.title = "Login dulu untuk membuka fitur ini";
            el.insertAdjacentHTML("afterbegin", LOCK_ICON);
        });
    }

    document.addEventListener("click", (e) => {
        const el = e.target.closest("[data-requires-login]");
        if (!el || auth.isLoggedIn()) return;
        e.preventDefault();
        requireLogin({ next: el.dataset.requiresLogin });
    });
})();