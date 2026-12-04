const TCDB = (() => {
    let cache = [];
    // Server mengirim "/assets/uploads/x.png"; di folder XAMPP harus jadi "<root>/assets/uploads/x.png"
    const fixUrl = (u) => (typeof u === "string" && /^\/?assets\//.test(u) ? TC.ROOT + u.replace(/^\//, "") : u);
    const getToken = () => {
        try {
            const u = window.TC && TC.auth && typeof TC.auth.user === "function" ? TC.auth.user() : null;
            if (u && u.token) return u.token;
            const saved = JSON.parse(localStorage.getItem("twinkle_user") || "null");
            if (saved && saved.token) return saved.token;
            return localStorage.getItem("twinkle_token") || "";
        } catch {
            return "";
        }
    };
    const headers = () => {
        const token = getToken();
        return {
            "Content-Type": "application/json",
            Authorization: token ? "Bearer " + token : "",
        };
    };
    const blobToDataUrl = (b) =>
        new Promise((ok) => {
            if (!b) return ok(null);
            if (typeof b === "string") return ok(b);
            const r = new FileReader();
            r.onload = () => ok(r.result);
            r.readAsDataURL(b);
        });

    return {
        async add(owner, photo, gif, thumb, lay, vid, vext, t, meta = {}) {
            const [photoData, gifData, thumbData] = await Promise.all([
                blobToDataUrl(photo),
                blobToDataUrl(gif),
                blobToDataUrl(thumb),
            ]);
            const res = await fetch(TC.api("album"), {
                method: "POST",
                credentials: "same-origin",
                headers: headers(),
                body: JSON.stringify({
                    photoData,
                    gifData,
                    thumbData,
                    layout: lay || meta.layout || "strip",
                    ...meta,
                }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Gagal menyimpan ke database");
            return data.id;
        },
        async list() {
            const res = await fetch(TC.api("album"), {
                credentials: "same-origin",
                headers: headers(),
            });
            if (!res.ok) throw new Error("Gagal memuat album");
            const rows = await res.json();
            const list = Array.isArray(rows) ? rows : rows.items || [];
            const MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;
            const now = Date.now();
            cache = list
                .map((x) => {
                    const t = Number(x.t) || now;
                    const expiresAt = Number(x.expiresAt) || t + MAX_AGE_MS;
                    const daysLeft = Math.max(0, Math.ceil((expiresAt - now) / 86400000));
                    return {
                        ...x,
                        photo: fixUrl(x.photo),
                        gif: fixUrl(x.gif),
                        thumb: fixUrl(x.thumb),
                        t,
                        expiresAt,
                        daysLeft,
                    };
                })
                .filter((x) => now - x.t <= MAX_AGE_MS);
            return cache;
        },
        async get(id) {
            let item = cache.find((x) => String(x.id) === String(id));
            if (!item) {
                await this.list();
                item = cache.find((x) => String(x.id) === String(id));
            }
            if (!item) return null;
            const photo = await (await fetch(item.photo)).blob();
            const gif = item.gif ? await (await fetch(item.gif)).blob() : null;
            return { id: item.id, photo, gif, vid: null };
        },
        async del(id) {
            const res = await fetch(`${TC.api("album")}?id=${encodeURIComponent(id)}`, {
                method: "DELETE",
                credentials: "same-origin",
                headers: headers(),
            });
            if (!res.ok) throw new Error("Gagal menghapus");
            cache = cache.filter((x) => String(x.id) !== String(id));
        },
    };
})();