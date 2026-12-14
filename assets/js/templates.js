const IMG = window.TIMG || [];
/* Bingkai polos = 5 template favorit (layout.js) + bingkai warna/pola (frames-data.js) */
const PLAIN = [
    ...TC.TEMPLATES.map((t) => ({ id: t.id, name: t.name, bg: t.c1, fg: t.c2, ink: t.text, grad: true })),
    ...(window.TFRAMES || []).map((f) => ({ id: f.id, name: f.name, bg: f.bg, fg: f.fg || f.bg, ink: f.ink, img: f.img, sizes: f.sizes })),
];
/* Ukuran polos: kolom x baris yang digambar pada kartu + kunci tata letak untuk tombol "Pakai" */
const GRID = {
    "1x1": { c: 1, n: 1, lay: "p1" },
    "2x2": { c: 2, n: 4, lay: "g4" },
    "3x2": { c: 2, n: 6, lay: "d3" },
    "4x2": { c: 2, n: 8, lay: "d4" },
};

/* [DATA] Daftar chip. k = kunci, test = fungsi penyaring template gambar */
const SIZES = [
    ["all", "Semua"],
    ["fav", "Favorit"],
    ["1x1", "1x1"],
    ["2x1", "2x1"],
    ["3x1", "3x1"],
    ["4x1", "4x1"],
    ["2x2", "2x2"],
    ["3x2", "3x2"],
    ["4x2", "4x2"],
    ["l4c", "Life4Cuts"],
];
/* rev19c: chip "Favorit" (tidak ikut hitungan "Semua" agar tidak dobel). Isi: template gambar + bingkai pilihan */
const FAV_IMG = ["monkey-pose-gelap-4x1", "monkey-pose-terang-4x1"];
const FAV_PLAIN = ["fi-denim-bintang", "fi-denim-galaxy", "fi-gingham-merah", "fi-beludru-merah", "fi-garis-biru", "fi-rajut-krem", "fi-kayu-bintang"];
const sizeLabel = (k) => (k === "l4c" ? "Life4Cuts" : String(k).replace("x", "×"));
const imgFor = (k) =>
    IMG.filter((t) => (k === "all" ? true : window.tsizeOf(t) === k));
const plainFor = (k) => PLAIN.filter((f) => !f.sizes || f.sizes.includes(k));
const countOne = (k) => (GRID[k] ? plainFor(k).length + (k === "1x1" ? imgFor("1x1").length : 0) : imgFor(k).length);
/* rev19: chip "Semua" = jumlah SEMUA template dari semua ukuran (1x1, 2x1, 3x1, 4x1, 2x2, 3x2, 4x2) */
const REAL = SIZES.filter(([z]) => z !== "all" && z !== "fav");
const countFor = (k) => (k === "all" ? REAL.reduce((a, [z]) => a + countOne(z), 0) : k === "fav" ? FAV_IMG.length + FAV_PLAIN.length : countOne(k));
/* kartu satu ukuran (template gambar + bingkai polos) */
const favCards = () => [
    ...FAV_IMG.map((id) => IMG.find((t) => t.id === id)).filter(Boolean).map(cardImg),
    ...FAV_PLAIN.map((id) => PLAIN.find((f) => f.id === id)).filter(Boolean).map((f) => cardPlain(f, "2x2", true)),
];
const cardsOf = (k) => (GRID[k] ? [...imgFor(k).map(cardImg), ...plainFor(k).map((f) => cardPlain(f, k))] : imgFor(k).map(cardImg));

/* Kartu template gambar (bingkai transparan). Tombol Pakai -> photobooth.php?template=ti-<id> */
const cardImg = (t) => `<article class="tpl">
        <div class="tpl__img">
            <img src="${TC.asset("images/template/" + t.ov)}" alt="Template ${t.name}" loading="lazy" style="aspect-ratio:${t.w}/${t.h}">
            <button type="button" class="hover-pill tpl-detail-btn" data-detail-img="${t.id}">Lihat detail</button>
        </div>
        <h3 class="tpl__name">${t.name} <small>${t.n} foto</small></h3>
        <a class="btn btn--outline btn--block" href="photobooth.php?template=ti-${t.id}">Pakai template</a></article>`;

/* Kartu bingkai polos: kotak bernomor mengikuti ukuran. Tombol Pakai -> photobooth.php?template=<id>&grid=<kunci tata letak> */
function cardPlain(f, size, fav) {
    const g = GRID[size];
    const boxes = Array.from({ length: g.n }, (_, i) => `<span class="tpl__ph" aria-hidden="true">${i + 1}</span>`).join("");
    const bg = f.img ? `${f.bg} url('${TC.asset(f.img)}') center/cover` : f.grad ? `linear-gradient(135deg, ${f.bg}, ${f.fg})` : f.bg;
    return `<article class="tpl">
        <div class="tpl__strip tpl__strip--grid" style="--c:${g.c};background:${bg};color:${f.ink};border:0">${boxes}<span class="tpl__brand">Twinkle Cam</span><button type="button" class="hover-pill tpl-detail-btn" data-detail-plain="${f.id}" data-detail-size="${size}"${fav ? ' data-fav="1"' : ""}>Lihat detail</button></div>
        <h3 class="tpl__name">${f.name} <small>${fav && f.sizes ? f.sizes.map((z) => z.replace("x", "×")).join(" · ") : size.replace("x", "×") + " · " + g.n + " foto"}</small></h3>
        <a class="btn btn--outline btn--block" href="photobooth.php?template=${f.id}&grid=${g.lay}">Pakai template</a></article>`;
}

const grid = document.getElementById("tiGrid");
const bar = document.getElementById("tiFilter");
const note = document.getElementById("tiNote");
let cur = "all";

/* Menggambar ulang kartu sesuai chip aktif */
function draw() {
    if (cur === "fav") {
        grid.className = "tpl-grid tpl-grid--img tpl-grid--plain";
        grid.innerHTML = favCards().join("");
        note.textContent = "Template favorit pilihan kami. Bingkai bergambar tersedia di ukuran 2×2, 3×2 dan 4×2; tekan Lihat detail untuk memilih ukurannya.";
    } else if (cur === "all") {
        /* Semua: tiap ukuran punya bagian sendiri dengan judul, jadi seluruh template terlihat sekaligus */
        grid.className = "tpl-sections";
        grid.innerHTML = SIZES.filter(([z]) => z !== "all" && z !== "fav")
            .map(([z, label]) => {
                const cards = cardsOf(z);
                return `<section class="tpl-sec"><h2 class="tpl-sec__title">${label.replace("x", "×")} <small>${cards.length} template</small></h2><div class="tpl-grid tpl-grid--img${GRID[z] ? " tpl-grid--plain" : ""}">${cards.join("")}</div></section>`;
            })
            .join("");
        note.textContent = `Semua ${countFor("all")} template dari semua ukuran. Pilih chip ukuran di atas untuk menyaringnya.`;
    } else {
        grid.className = "tpl-grid tpl-grid--img" + (GRID[cur] ? " tpl-grid--plain" : "");
        grid.innerHTML = cardsOf(cur).join("");
        note.textContent = GRID[cur]
            ? `Bingkai untuk ukuran ${cur.replace("x", "×")}. Pilih tata letak ${cur.replace("x", "×")} di Photobooth untuk memakainya.`
            : cur === "l4c"
              ? "Template khusus tata letak Life4Cuts: foto kamu di kiri, foto referensi pose di kanan."
              : "";
    }
    [...bar.children].forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === cur)));
}

SIZES.forEach(([k, label]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.dataset.k = k;
    b.innerHTML = `${label} <small>${countFor(k)}</small>`;
    b.onclick = () => ((cur = k), draw());
    bar.appendChild(b);
});
draw();
grid.addEventListener("click", (e) => {
    const btn = e.target.closest(".tpl-detail-btn");
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    const imgId = btn.dataset.detailImg;
    if (imgId) {
        const t = IMG.find((x) => x.id === imgId);
        if (!t) return;
        const dlg = TC.openModal({
            icon: "🖼️",
            title: t.name,
            text: `Template gambar · Ukuran ${sizeLabel(window.tsizeOf(t))} · ${t.n} foto`,
            actions: [
                { label: "Pakai template", href: `photobooth.php?template=ti-${t.id}`, variant: "cta" },
                { label: "Tutup" },
            ],
        });
        const box = dlg.querySelector(".modal__box");
        const prev = document.createElement("div");
        prev.className = "tpl-modal-prev";
        prev.innerHTML = `<img src="${TC.asset("images/template/" + t.ov)}" alt="Pratinjau ${t.name}" style="max-height:260px;width:auto;margin:0.8rem auto 0;border-radius:8px;box-shadow:var(--shadow)">`;
        box.insertBefore(prev, box.querySelector(".modal__actions"));
        return;
    }
    const plainId = btn.dataset.detailPlain;
    const size = btn.dataset.detailSize;
    const f = PLAIN.find((x) => x.id === plainId);
    const g = GRID[size];
    if (!f || !g) return;
    const dlg2 = TC.openModal({
        icon: "🎨",
        title: f.name,
        text: `Bingkai · Ukuran ${size.replace("x", "×")} · ${g.n} foto`,
        actions: [
            ...(btn.dataset.fav && f.sizes
                ? f.sizes.map((z) => ({ label: `Pakai di ${z.replace("x", "×")}`, href: `photobooth.php?template=${f.id}&grid=${GRID[z].lay}`, variant: z === "2x2" ? "cta" : undefined }))
                : [{ label: "Pakai template", href: `photobooth.php?template=${f.id}&grid=${g.lay}`, variant: "cta" }]),
            { label: "Tutup" },
        ],
    });
    if (f.img) {
        const box2 = dlg2.querySelector(".modal__box");
        const prev2 = document.createElement("div");
        prev2.className = "tpl-modal-prev";
        prev2.innerHTML = `<img src="${TC.asset(f.img)}" alt="Pratinjau ${f.name}" style="max-height:260px;width:auto;max-width:100%;margin:0.8rem auto 0;border-radius:8px;box-shadow:var(--shadow)">`;
        box2.insertBefore(prev2, box2.querySelector(".modal__actions"));
    }
});
