const TCDB = (() => {
    let cache = [];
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
            const res = await fetch("/api/album", {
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
            const res = await fetch("/api/album", {
                credentials: "same-origin",
                headers: headers(),
            });
            if (!res.ok) throw new Error("Gagal memuat album");
            const rows = await res.json();
            const list = Array.isArray(rows) ? rows : rows.items || [];
            cache = list.map((x) => ({ ...x, t: Number(x.t) || Date.now() }));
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
            const res = await fetch(`/api/album?id=${encodeURIComponent(id)}`, {
                method: "DELETE",
                credentials: "same-origin",
                headers: headers(),
            });
            if (!res.ok) throw new Error("Gagal menghapus");
            cache = cache.filter((x) => String(x.id) !== String(id));
        },
    };
})();