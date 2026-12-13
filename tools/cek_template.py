#!/usr/bin/env python3
"""Cek template gambar sebelum di-push. Jalankan dari folder utama proyek:  python3 tools/cek_template.py
Memeriksa: (1) satu kelas (jumlah foto sama) = ukuran & jendela foto identik, (2) berkas .webp & -bg.jpg ada dan seukuran
(untuk 4x1), (3) lubang transparan pada bingkai tertutup slot di data (bila tidak: catatan, bukan error). Butuh: pip install pillow"""
import json, os, sys
from PIL import Image

DIR, JS = "assets/images/template/", "assets/js/template-images.js"
s = open(JS).read(); i = s.index("window.TIMG"); j = s.index("[", i); d = 0
for k in range(j, len(s)):
    d += s[k] == "["; d -= s[k] == "]"
    if d == 0: break
T = json.loads(s[j:k + 1]); problems = []; warns = []

def holes(path):
    a = Image.open(path).convert("RGBA").split()[3]; w, h = a.size; col = [a.getpixel((w // 2, y)) < 20 for y in range(h)]; out = []; y = 0
    while y < h:
        if col[y]:
            y0 = y
            while y < h and col[y]: y += 1
            if y - y0 >= 150:
                ym = (y0 + y - 1) // 2; xs = [x for x in range(w) if a.getpixel((x, ym)) < 20]; out.append((xs[0], y0, xs[-1] + 1, y))
        else: y += 1
    return out

ref = {}
for t in T:
    for f in (t["ov"], t["bg"]):
        if not os.path.exists(DIR + f): problems.append(f"{t['id']}: berkas {f} tidak ada")
    if os.path.exists(DIR + t["ov"]):
        if Image.open(DIR + t["ov"]).size != (t["w"], t["h"]): problems.append(f"{t['id']}: ukuran .webp tidak sama dengan w/h di data")
        sl = [(x * t["w"], y * t["h"], (x + w) * t["w"], (y + h) * t["h"]) for x, y, w, h in t["slots"]]
        for hx0, hy0, hx1, hy1 in holes(DIR + t["ov"])[: t["n"]]:
            if not any(a <= hx0 + 1 and b <= hy0 + 1 and c >= hx1 - 1 and e >= hy1 - 1 for a, b, c, e in sl):
                warns.append(f"{t['id']}: lubang transparan ({hx0},{hy0})-({hx1},{hy1}) lebih besar dari slot foto (bisa jadi area transparan dekoratif; cek tampilannya)")
    sig = json.dumps([t["w"], t["h"], t["slots"]])
    key = (t["n"], bool(t.get("ref")))  # template dengan foto referensi (ref) = kelas sendiri
    if key not in ref: ref[key] = (sig, t["id"])
    elif ref[key][0] != sig: problems.append(f"{t['id']}: ukuran/jendela beda dengan {ref[key][1]} (kelas {t['n']} foto)")
print("OK, semua template seragam." if not problems else "\n".join(["MASALAH:"] + problems))
if warns: print("\n".join(["Catatan (bukan error):"] + warns))
sys.exit(1 if problems else 0)
