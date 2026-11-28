const TCDB = (() => {
    let cache = [];
    const headers = () => {
        const u = TC.auth.user();
        return {
            "Content-Type": "application/json",
            Authorization: u && u.token ? "Bearer " + u.token : "",
        };
    };
    const blobToDataUrl = (b) =>
        new Promise((ok) => {
            if (!b) return ok(null);
            const r = new FileReader();
            r.onload = () => ok(r.result);
            r.readAsDataURL(b);
        });

    return {
        async add(owner, photo, gif, thumb, lay, vid, vext, t, meta = {}) {
            const [photoData, gifData] = await Promise.all([blobToDataUrl(photo), blobToDataUrl(gif)]);
            const res = await fetch("/api/album", {
                method: "POST",
                headers: headers(),
                body: JSON.stringify({
                    photoData,
                    gifData,
                    thumbData: thumb,
                    ...meta,
                }),
            });
            
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Gagal menyimpan ke database");
            return data.id;
        },
        async list() {
            const res = await fetch("/api/album", { headers: headers() });
            if (!res.ok) throw new Error("Gagal memuat album");
            const rows = await res.json();
            cache = rows.map((x) => ({ ...x, t: Number(x.t) || Date.now() }));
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
                headers: headers(),
            });
            if (!res.ok) throw new Error("Gagal menghapus");
            cache = cache.filter((x) => String(x.id) !== String(id));
        },
    };
})();