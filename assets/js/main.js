/* [REVISI CEPAT] Animasi strip hero (auto-cetak tiap 7 dtk): bagian "if (!RM)" | Angka statistik: .stats b[data-count] | Muncul saat scroll: selector di IntersectionObserver */
/* TWINKLE CAM — Interaksi & animasi Beranda */
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.add("js");

/* Total semua template = sama dengan chip "Semua" di halaman Templates (template gambar + bingkai polos per ukuran).
   Dihitung otomatis dari data; angka di HTML (251) hanya cadangan bila data gagal dimuat. */
(function () {
    try {
        const el = document.getElementById("statTemplates"), IMG = window.TIMG || [], FR = window.TFRAMES || [];
        if (!el || !IMG.length || !window.tsizeOf || !(window.TC && TC.TEMPLATES)) return;
        let total = 0;
        for (const k of ["1x1", "2x1", "3x1", "4x1", "2x2", "3x2", "4x2", "l4c"]) {
            const img = IMG.filter((t) => window.tsizeOf(t) === k).length;
            if (window.TSIZE_PLAIN.includes(k)) {
                const p = TC.TEMPLATES.length + FR.filter((f) => !f.sizes || f.sizes.includes(k)).length;
                total += p + (k === "1x1" ? img : 0);
            } else total += img;
        }
        if (total > 0) el.dataset.count = total;
    } catch (e) {}
})();

/* Angka statistik naik saat terlihat */
const counter = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    counter.unobserve(e.target);
    const b = e.target.querySelector("b"), to = +b.dataset.count;
    if (RM) return (b.textContent = to);
    const t0 = performance.now();
    (function tick(t) { const k = Math.min(1, (t - t0) / 900); b.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); })(t0);
}), { threshold: 0.4 });
document.querySelectorAll(".stats > div").forEach((el) => counter.observe(el));

const frame = document.getElementById("frame");
const shoot = () => {
    frame.classList.remove("is-shooting");
    void frame.offsetWidth; // restart animasi
    frame.classList.add("is-shooting");
};
frame.addEventListener("click", shoot); // klik = cetak ulang

// Putar ulang tutorial (hanya muncul otomatis untuk pengunjung baru)
document.getElementById("replayTutorial")?.addEventListener("click", () => TC.tutorial?.open());

// Muncul bertahap saat di-scroll
const io = new IntersectionObserver(
    (entries) =>
        entries.forEach((e) => {
            if (e.isIntersecting) {
                e.target.classList.add("is-in");
                io.unobserve(e.target);
            }
        }),
    { threshold: 0.15 },
);
document.querySelectorAll(".section__title, .step, .section .center, .reveal, .stats > div, .tplc").forEach((el) => {
    el.classList.add("reveal");
    el.style.setProperty("--i", el.classList.contains("step") ? [...el.parentNode.children].indexOf(el) : 0);
    io.observe(el);
});

if (!RM) {
    // Strip foto "dicetak" otomatis, diulang tiap beberapa detik
    setTimeout(shoot, 900);
    setInterval(() => !document.hidden && shoot(), 7000);

    // Bingkai miring mengikuti pointer (desktop saja)
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const v = document.querySelector(".hero__visual");
        v.addEventListener("pointermove", (e) => {
            const r = v.getBoundingClientRect();
            v.style.setProperty("--rx", `${-((e.clientY - r.top) / r.height - 0.5) * 10}deg`);
            v.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 12}deg`);
        });
        v.addEventListener("pointerleave", () => {
            v.style.setProperty("--rx", "0deg");
            v.style.setProperty("--ry", "0deg");
        });
    }
}
