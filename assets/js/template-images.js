/* =========================================================
   TWINKLE CAM — DATA TEMPLATE GAMBAR (dibuat dari website kelompok)
   Tiap template punya DUA berkas gambar di assets/images/template/:
     <id>.webp    = bingkai transparan (area foto bolong) -> dipakai "susunan asli"
     <id>-bg.jpg  = versi latar (lubang sudah diisi warna sekitar) -> dipakai di SEMUA tata letak
   Properti: id, name, cat (standar), n (jumlah foto di susunan asli),
             w/h (ukuran gambar), slots = [[x,y,lebar,tinggi]] pecahan 0-1,
             ins = [kiri,atas,kanan,bawah] pecahan pinggiran template (dipakai nineSlice untuk latar di semua tata letak)
             c1/c2 (warna atas/bawah, dipakai sebagai cadangan), ink (warna teks di atas latar)
   Tambah template baru = tambah satu objek di sini + taruh dua gambarnya di folder template.
   UKURAN STANDAR (rev17): semua template SATU KELAS (jumlah foto n sama) HARUS seukuran dan berjendela foto sama persis,
   supaya hasil foto tidak berubah saat ganti template:  2x1 = 709x1063 | 3x1 = 800x1484 | 4x1 = 533x1600 (webp & jpg bg sama ukuran).
   Cek dengan: python3 tools/cek_template.py   (peringatan juga muncul di Console browser bila ada yang beda)
   ========================================================= */
/* rev19: ditambah 5 template baru per kelas strip (2x1, 3x1, 4x1). Jendela foto dipotong persis (tanpa garis/bayangan di tepi foto). */
/* rev19b: +20 template per kelas strip bergaya Retro, Vintage, Minimal, Modern (cat = nama gaya). */
/* rev15: template PORTRAIT/persegi (jendela foto lebih tinggi dari lebar) dihapus karena tidak cocok dengan kamera landscape. Hanya template dengan jendela landscape (rasio >= 1,2) yang dipakai. */
window.TIMG = [
 {
  "id": "coastal-sardines-2x1",
  "name": "Coastal Sardines",
  "cat": "standar",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "coastal-sardines-2x1.webp",
  "bg": "coastal-sardines-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#798ca8",
  "c2": "#6b809b",
  "ink": "#ffffff",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "edgy-doodle-stars-2x1",
  "name": "Edgy Doodle Stars",
  "cat": "standar",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "edgy-doodle-stars-2x1.webp",
  "bg": "edgy-doodle-stars-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#28221e",
  "c2": "#46413b",
  "ink": "#ffffff",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "minimalist-checkered-2x1",
  "name": "Minimalist Checkered",
  "cat": "standar",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "minimalist-checkered-2x1.webp",
  "bg": "minimalist-checkered-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#2a5337",
  "c2": "#345c40",
  "ink": "#ffffff",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "peach-gingham-2x1",
  "name": "Peach Gingham",
  "cat": "standar",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "peach-gingham-2x1.webp",
  "bg": "peach-gingham-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#ffd9c2",
  "c2": "#ffbf9e",
  "ink": "#5a2a1a",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "matcha-sprinkle-2x1",
  "name": "Matcha Sprinkle",
  "cat": "standar",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "matcha-sprinkle-2x1.webp",
  "bg": "matcha-sprinkle-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#cfe8c0",
  "c2": "#bddcab",
  "ink": "#1d3a22",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "lilac-cloud-2x1",
  "name": "Lilac Cloud",
  "cat": "standar",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "lilac-cloud-2x1.webp",
  "bg": "lilac-cloud-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#cdbcff",
  "c2": "#ffd6ec",
  "ink": "#3c2a7a",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "retro-sunburst-2x1",
  "name": "Retro Sunburst",
  "cat": "standar",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "retro-sunburst-2x1.webp",
  "bg": "retro-sunburst-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#ffb04a",
  "c2": "#ff8a3d",
  "ink": "#4a1d00",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "cherry-cola-2x1",
  "name": "Cherry Cola",
  "cat": "standar",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "cherry-cola-2x1.webp",
  "bg": "cherry-cola-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#c8283a",
  "c2": "#b21f31",
  "ink": "#fff1d6",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "retro-groovy-sunset-2x1",
  "name": "Retro Groovy Sunset",
  "cat": "retro",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "retro-groovy-sunset-2x1.webp",
  "bg": "retro-groovy-sunset-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#f6e3c0",
  "c2": "#f2a541",
  "ink": "#7a2a14",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "retro-disco-ball-2x1",
  "name": "Retro Disco Ball",
  "cat": "retro",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "retro-disco-ball-2x1.webp",
  "bg": "retro-disco-ball-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#2a1245",
  "c2": "#6a1f86",
  "ink": "#ff9bf0",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "retro-soda-diner-2x1",
  "name": "Retro Soda Diner",
  "cat": "retro",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "retro-soda-diner-2x1.webp",
  "bg": "retro-soda-diner-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#f7fbf8",
  "c2": "#a6e0d3",
  "ink": "#d6283a",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "retro-memphis-80s-2x1",
  "name": "Retro Memphis 80s",
  "cat": "retro",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "retro-memphis-80s-2x1.webp",
  "bg": "retro-memphis-80s-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#fff8ec",
  "c2": "#ffe9b8",
  "ink": "#2b2d42",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "retro-smiley-daze-2x1",
  "name": "Retro Smiley Daze",
  "cat": "retro",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "retro-smiley-daze-2x1.webp",
  "bg": "retro-smiley-daze-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#ffe033",
  "c2": "#ffc400",
  "ink": "#1f1300",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "vintage-sepia-paper-2x1",
  "name": "Vintage Sepia Paper",
  "cat": "vintage",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "vintage-sepia-paper-2x1.webp",
  "bg": "vintage-sepia-paper-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#e6d3a8",
  "c2": "#d8c293",
  "ink": "#5a3a1c",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "vintage-rose-parlour-2x1",
  "name": "Vintage Rose Parlour",
  "cat": "vintage",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "vintage-rose-parlour-2x1.webp",
  "bg": "vintage-rose-parlour-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#ecd2cd",
  "c2": "#e0bbb5",
  "ink": "#8a3b47",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "vintage-old-postcard-2x1",
  "name": "Vintage Old Postcard",
  "cat": "vintage",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "vintage-old-postcard-2x1.webp",
  "bg": "vintage-old-postcard-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#f1e5ca",
  "c2": "#ead9b6",
  "ink": "#2b3a67",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "vintage-botanical-green-2x1",
  "name": "Vintage Botanical Green",
  "cat": "vintage",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "vintage-botanical-green-2x1.webp",
  "bg": "vintage-botanical-green-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#2d4636",
  "c2": "#223528",
  "ink": "#e9dcb5",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "vintage-tea-time-2x1",
  "name": "Vintage Tea Time",
  "cat": "vintage",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "vintage-tea-time-2x1.webp",
  "bg": "vintage-tea-time-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#f2efe6",
  "c2": "#c9d6e0",
  "ink": "#3d5a78",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "minimal-pure-white-2x1",
  "name": "Minimal Pure White",
  "cat": "minimal",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "minimal-pure-white-2x1.webp",
  "bg": "minimal-pure-white-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#fbfbfa",
  "c2": "#f0f0ee",
  "ink": "#222222",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "minimal-warm-greige-2x1",
  "name": "Minimal Warm Greige",
  "cat": "minimal",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "minimal-warm-greige-2x1.webp",
  "bg": "minimal-warm-greige-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#e6dfd4",
  "c2": "#ddd5c8",
  "ink": "#5d5347",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "minimal-sage-calm-2x1",
  "name": "Minimal Sage Calm",
  "cat": "minimal",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "minimal-sage-calm-2x1.webp",
  "bg": "minimal-sage-calm-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#d3dccd",
  "c2": "#c8d3c1",
  "ink": "#3f5441",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "minimal-soft-blush-2x1",
  "name": "Minimal Soft Blush",
  "cat": "minimal",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "minimal-soft-blush-2x1.webp",
  "bg": "minimal-soft-blush-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#f4e1de",
  "c2": "#eed3cf",
  "ink": "#9a565b",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "minimal-mono-black-2x1",
  "name": "Minimal Mono Black",
  "cat": "minimal",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "minimal-mono-black-2x1.webp",
  "bg": "minimal-mono-black-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#151515",
  "c2": "#0d0d0d",
  "ink": "#f0f0f0",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "modern-aurora-gradient-2x1",
  "name": "Modern Aurora Gradient",
  "cat": "modern",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "modern-aurora-gradient-2x1.webp",
  "bg": "modern-aurora-gradient-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#0e1030",
  "c2": "#3a2a8a",
  "ink": "#ffffff",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "modern-color-block-2x1",
  "name": "Modern Color Block",
  "cat": "modern",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "modern-color-block-2x1.webp",
  "bg": "modern-color-block-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#3b5bff",
  "c2": "#ffe14d",
  "ink": "#111111",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "modern-glass-lilac-2x1",
  "name": "Modern Glass Lilac",
  "cat": "modern",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "modern-glass-lilac-2x1.webp",
  "bg": "modern-glass-lilac-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#f1ecff",
  "c2": "#e0d6ff",
  "ink": "#4a3b8f",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "modern-cyber-mint-2x1",
  "name": "Modern Cyber Mint",
  "cat": "modern",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "modern-cyber-mint-2x1.webp",
  "bg": "modern-cyber-mint-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#06201f",
  "c2": "#0b3a36",
  "ink": "#7dffe0",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "modern-sunrise-duotone-2x1",
  "name": "Modern Sunrise Duotone",
  "cat": "modern",
  "n": 2,
  "w": 709,
  "h": 1063,
  "ov": "modern-sunrise-duotone-2x1.webp",
  "bg": "modern-sunrise-duotone-2x1-bg.jpg",
  "slots": [
   [
    0.0748,
    0.1072,
    0.8491,
    0.3528
   ],
   [
    0.0748,
    0.5005,
    0.8491,
    0.3528
   ]
  ],
  "c1": "#ff7a59",
  "c2": "#ff5f8a",
  "ink": "#ffffff",
  "ins": [
   0.0752,
   0.1075,
   0.0752,
   0.1475
  ]
 },
 {
  "id": "90s-scrapbook-3x1",
  "name": "90s Scrapbook",
  "cat": "standar",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "90s-scrapbook-3x1.webp",
  "bg": "90s-scrapbook-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#ab8e78",
  "c2": "#b2abae",
  "ink": "#1c1433",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "cottagecore-picnic-3x1",
  "name": "Cottagecore Picnic",
  "cat": "standar",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "cottagecore-picnic-3x1.webp",
  "bg": "cottagecore-picnic-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#687642",
  "c2": "#7a884b",
  "ink": "#ffffff",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "midnight-lace-3x1",
  "name": "Midnight Lace",
  "cat": "standar",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "midnight-lace-3x1.webp",
  "bg": "midnight-lace-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#2d3148",
  "c2": "#343649",
  "ink": "#ffffff",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "pastel-dreamland-3x1",
  "name": "Pastel Dreamland",
  "cat": "standar",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "pastel-dreamland-3x1.webp",
  "bg": "pastel-dreamland-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#e0dbc1",
  "c2": "#e3dba1",
  "ink": "#1c1433",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "retro-denim-lace-3x1",
  "name": "Retro Denim Lace",
  "cat": "standar",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "retro-denim-lace-3x1.webp",
  "bg": "retro-denim-lace-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#642b2a",
  "c2": "#693434",
  "ink": "#ffffff",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "bubblegum-pop-3x1",
  "name": "Bubblegum Pop",
  "cat": "standar",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "bubblegum-pop-3x1.webp",
  "bg": "bubblegum-pop-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#ff9ccf",
  "c2": "#ffd0e8",
  "ink": "#7a0f45",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "ocean-wave-3x1",
  "name": "Ocean Wave",
  "cat": "standar",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "ocean-wave-3x1.webp",
  "bg": "ocean-wave-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#bfe8ff",
  "c2": "#2f7fd1",
  "ink": "#ffffff",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "sunny-daisy-3x1",
  "name": "Sunny Daisy",
  "cat": "standar",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "sunny-daisy-3x1.webp",
  "bg": "sunny-daisy-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#ffe97a",
  "c2": "#ffd84a",
  "ink": "#6a3b00",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "noir-film-3x1",
  "name": "Noir Film",
  "cat": "standar",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "noir-film-3x1.webp",
  "bg": "noir-film-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#161618",
  "c2": "#0e0e10",
  "ink": "#f5d78a",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "strawberry-milk-3x1",
  "name": "Strawberry Milk",
  "cat": "standar",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "strawberry-milk-3x1.webp",
  "bg": "strawberry-milk-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#fff2ee",
  "c2": "#ffd3dc",
  "ink": "#7a1d3a",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "retro-groovy-sunset-3x1",
  "name": "Retro Groovy Sunset",
  "cat": "retro",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "retro-groovy-sunset-3x1.webp",
  "bg": "retro-groovy-sunset-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#f6e3c0",
  "c2": "#f2a541",
  "ink": "#7a2a14",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "retro-disco-ball-3x1",
  "name": "Retro Disco Ball",
  "cat": "retro",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "retro-disco-ball-3x1.webp",
  "bg": "retro-disco-ball-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#2a1245",
  "c2": "#6a1f86",
  "ink": "#ff9bf0",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "retro-soda-diner-3x1",
  "name": "Retro Soda Diner",
  "cat": "retro",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "retro-soda-diner-3x1.webp",
  "bg": "retro-soda-diner-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#f7fbf8",
  "c2": "#a6e0d3",
  "ink": "#d6283a",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "retro-memphis-80s-3x1",
  "name": "Retro Memphis 80s",
  "cat": "retro",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "retro-memphis-80s-3x1.webp",
  "bg": "retro-memphis-80s-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#fff8ec",
  "c2": "#ffe9b8",
  "ink": "#2b2d42",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "retro-smiley-daze-3x1",
  "name": "Retro Smiley Daze",
  "cat": "retro",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "retro-smiley-daze-3x1.webp",
  "bg": "retro-smiley-daze-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#ffe033",
  "c2": "#ffc400",
  "ink": "#1f1300",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "vintage-sepia-paper-3x1",
  "name": "Vintage Sepia Paper",
  "cat": "vintage",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "vintage-sepia-paper-3x1.webp",
  "bg": "vintage-sepia-paper-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#e6d3a8",
  "c2": "#d8c293",
  "ink": "#5a3a1c",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "vintage-rose-parlour-3x1",
  "name": "Vintage Rose Parlour",
  "cat": "vintage",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "vintage-rose-parlour-3x1.webp",
  "bg": "vintage-rose-parlour-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#ecd2cd",
  "c2": "#e0bbb5",
  "ink": "#8a3b47",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "vintage-old-postcard-3x1",
  "name": "Vintage Old Postcard",
  "cat": "vintage",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "vintage-old-postcard-3x1.webp",
  "bg": "vintage-old-postcard-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#f1e5ca",
  "c2": "#ead9b6",
  "ink": "#2b3a67",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "vintage-botanical-green-3x1",
  "name": "Vintage Botanical Green",
  "cat": "vintage",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "vintage-botanical-green-3x1.webp",
  "bg": "vintage-botanical-green-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#2d4636",
  "c2": "#223528",
  "ink": "#e9dcb5",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "vintage-tea-time-3x1",
  "name": "Vintage Tea Time",
  "cat": "vintage",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "vintage-tea-time-3x1.webp",
  "bg": "vintage-tea-time-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#f2efe6",
  "c2": "#c9d6e0",
  "ink": "#3d5a78",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "minimal-pure-white-3x1",
  "name": "Minimal Pure White",
  "cat": "minimal",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "minimal-pure-white-3x1.webp",
  "bg": "minimal-pure-white-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#fbfbfa",
  "c2": "#f0f0ee",
  "ink": "#222222",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "minimal-warm-greige-3x1",
  "name": "Minimal Warm Greige",
  "cat": "minimal",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "minimal-warm-greige-3x1.webp",
  "bg": "minimal-warm-greige-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#e6dfd4",
  "c2": "#ddd5c8",
  "ink": "#5d5347",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "minimal-sage-calm-3x1",
  "name": "Minimal Sage Calm",
  "cat": "minimal",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "minimal-sage-calm-3x1.webp",
  "bg": "minimal-sage-calm-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#d3dccd",
  "c2": "#c8d3c1",
  "ink": "#3f5441",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "minimal-soft-blush-3x1",
  "name": "Minimal Soft Blush",
  "cat": "minimal",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "minimal-soft-blush-3x1.webp",
  "bg": "minimal-soft-blush-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#f4e1de",
  "c2": "#eed3cf",
  "ink": "#9a565b",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "minimal-mono-black-3x1",
  "name": "Minimal Mono Black",
  "cat": "minimal",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "minimal-mono-black-3x1.webp",
  "bg": "minimal-mono-black-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#151515",
  "c2": "#0d0d0d",
  "ink": "#f0f0f0",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "modern-aurora-gradient-3x1",
  "name": "Modern Aurora Gradient",
  "cat": "modern",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "modern-aurora-gradient-3x1.webp",
  "bg": "modern-aurora-gradient-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#0e1030",
  "c2": "#3a2a8a",
  "ink": "#ffffff",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "modern-color-block-3x1",
  "name": "Modern Color Block",
  "cat": "modern",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "modern-color-block-3x1.webp",
  "bg": "modern-color-block-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#3b5bff",
  "c2": "#ffe14d",
  "ink": "#111111",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "modern-glass-lilac-3x1",
  "name": "Modern Glass Lilac",
  "cat": "modern",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "modern-glass-lilac-3x1.webp",
  "bg": "modern-glass-lilac-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#f1ecff",
  "c2": "#e0d6ff",
  "ink": "#4a3b8f",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "modern-cyber-mint-3x1",
  "name": "Modern Cyber Mint",
  "cat": "modern",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "modern-cyber-mint-3x1.webp",
  "bg": "modern-cyber-mint-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#06201f",
  "c2": "#0b3a36",
  "ink": "#7dffe0",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "modern-sunrise-duotone-3x1",
  "name": "Modern Sunrise Duotone",
  "cat": "modern",
  "n": 3,
  "w": 800,
  "h": 1484,
  "ov": "modern-sunrise-duotone-3x1.webp",
  "bg": "modern-sunrise-duotone-3x1-bg.jpg",
  "slots": [
   [
    0.0788,
    0.0849,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.3747,
    0.8425,
    0.25
   ],
   [
    0.0788,
    0.6651,
    0.8425,
    0.25
   ]
  ],
  "c1": "#ff7a59",
  "c2": "#ff5f8a",
  "ink": "#ffffff",
  "ins": [
   0.0791,
   0.085,
   0.079,
   0.085
  ]
 },
 {
  "id": "black-polkadot-4x1",
  "name": "Black Polkadot",
  "cat": "standar",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "black-polkadot-4x1.webp",
  "bg": "black-polkadot-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#e1dbd8",
  "c2": "#c4c1b9",
  "ink": "#1c1433",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "blackwith-stars-4x1",
  "name": "Black with Stars",
  "cat": "standar",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "blackwith-stars-4x1.webp",
  "bg": "blackwith-stars-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#2e2e31",
  "c2": "#3c3839",
  "ink": "#ffffff",
  "ins": [
   0.0526,
   0.035,
   0.0527,
   0.0925
  ]
 },
 {
  "id": "blue-chess-4x1",
  "name": "Blue Chess",
  "cat": "standar",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "blue-chess-4x1.webp",
  "bg": "blue-chess-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#96b2be",
  "c2": "#96b2bc",
  "ink": "#1c1433",
  "ins": [
   0.0451,
   0.0325,
   0.0526,
   0.0925
  ]
 },
 {
  "id": "brown-leaves-4x1",
  "name": "Brown Leaves",
  "cat": "standar",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "brown-leaves-4x1.webp",
  "bg": "brown-leaves-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#3e2624",
  "c2": "#432826",
  "ink": "#ffffff",
  "ins": [
   0.0451,
   0.0325,
   0.0451,
   0.0925
  ]
 },
 {
  "id": "midnight-lavender-4x1",
  "name": "Midnight Lavender",
  "cat": "standar",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "midnight-lavender-4x1.webp",
  "bg": "midnight-lavender-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#34204e",
  "c2": "#352645",
  "ink": "#ffffff",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "navy-coquette-4x1",
  "name": "Navy Coquette",
  "cat": "standar",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "navy-coquette-4x1.webp",
  "bg": "navy-coquette-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#343a55",
  "c2": "#3c4456",
  "ink": "#ffffff",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "sweat-pinkand-yellow-4x1",
  "name": "Sweat Pink and Yellow",
  "cat": "standar",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "sweat-pinkand-yellow-4x1.webp",
  "bg": "sweat-pinkand-yellow-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#e5c7ac",
  "c2": "#eac7b2",
  "ink": "#1c1433",
  "ins": [
   0.0451,
   0.0325,
   0.0451,
   0.0925
  ]
 },
 {
  "id": "yellowmess-4x1",
  "name": "Yellow Mess",
  "cat": "standar",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "yellowmess-4x1.webp",
  "bg": "yellowmess-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#f9e489",
  "c2": "#ebd777",
  "ink": "#1c1433",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "mint-choco-4x1",
  "name": "Mint Choco",
  "cat": "standar",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "mint-choco-4x1.webp",
  "bg": "mint-choco-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#bff0dc",
  "c2": "#a8e6cf",
  "ink": "#4a2a1c",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "galaxy-sparkle-4x1",
  "name": "Galaxy Sparkle",
  "cat": "standar",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "galaxy-sparkle-4x1.webp",
  "bg": "galaxy-sparkle-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#1a1250",
  "c2": "#5b2a9a",
  "ink": "#ffe9a8",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "sakura-breeze-4x1",
  "name": "Sakura Breeze",
  "cat": "standar",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "sakura-breeze-4x1.webp",
  "bg": "sakura-breeze-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#ffe3ee",
  "c2": "#ffc2d9",
  "ink": "#7a1f45",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "pixel-arcade-4x1",
  "name": "Pixel Arcade",
  "cat": "standar",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "pixel-arcade-4x1.webp",
  "bg": "pixel-arcade-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#1b1033",
  "c2": "#2a1a4d",
  "ink": "#3df5c8",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "orange-soda-4x1",
  "name": "Orange Soda",
  "cat": "standar",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "orange-soda-4x1.webp",
  "bg": "orange-soda-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#ff9a3c",
  "c2": "#ffb866",
  "ink": "#6b2400",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "monkey-pose-gelap-4x1",
  "name": "Monkey Pose Gelap",
  "cat": "standar",
  "n": 4,
  "ref": true,
  "lay": "l4",
  "w": 1066,
  "h": 1600,
  "ov": "monkey-pose-gelap-4x1.webp",
  "bg": "monkey-pose-gelap-4x1-bg.jpg",
  "slots": [
   [
    0.0225,
    0.0319,
    0.4559,
    0.2087
   ],
   [
    0.0225,
    0.2544,
    0.4559,
    0.2087
   ],
   [
    0.0225,
    0.4775,
    0.4559,
    0.2087
   ],
   [
    0.0225,
    0.7013,
    0.4559,
    0.2087
   ]
  ],
  "c1": "#131315",
  "c2": "#0e0e10",
  "ink": "#f5d78a",
  "ins": [
   0.0225,
   0.0338,
   0.5,
   0.0919
  ]
 },
 {
  "id": "monkey-pose-terang-4x1",
  "name": "Monkey Pose Terang",
  "cat": "standar",
  "n": 4,
  "ref": true,
  "lay": "l4",
  "w": 1066,
  "h": 1600,
  "ov": "monkey-pose-terang-4x1.webp",
  "bg": "monkey-pose-terang-4x1-bg.jpg",
  "slots": [
   [
    0.0225,
    0.0319,
    0.4559,
    0.2087
   ],
   [
    0.0225,
    0.2544,
    0.4559,
    0.2087
   ],
   [
    0.0225,
    0.4775,
    0.4559,
    0.2087
   ],
   [
    0.0225,
    0.7013,
    0.4559,
    0.2087
   ]
  ],
  "c1": "#fbf6ec",
  "c2": "#f3e9d6",
  "ink": "#7a1d3a",
  "ins": [
   0.0225,
   0.0338,
   0.5,
   0.0919
  ]
 },
 {
  "id": "retro-groovy-sunset-4x1",
  "name": "Retro Groovy Sunset",
  "cat": "retro",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "retro-groovy-sunset-4x1.webp",
  "bg": "retro-groovy-sunset-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#f6e3c0",
  "c2": "#f2a541",
  "ink": "#7a2a14",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "retro-disco-ball-4x1",
  "name": "Retro Disco Ball",
  "cat": "retro",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "retro-disco-ball-4x1.webp",
  "bg": "retro-disco-ball-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#2a1245",
  "c2": "#6a1f86",
  "ink": "#ff9bf0",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "retro-soda-diner-4x1",
  "name": "Retro Soda Diner",
  "cat": "retro",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "retro-soda-diner-4x1.webp",
  "bg": "retro-soda-diner-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#f7fbf8",
  "c2": "#a6e0d3",
  "ink": "#d6283a",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "retro-memphis-80s-4x1",
  "name": "Retro Memphis 80s",
  "cat": "retro",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "retro-memphis-80s-4x1.webp",
  "bg": "retro-memphis-80s-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#fff8ec",
  "c2": "#ffe9b8",
  "ink": "#2b2d42",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "retro-smiley-daze-4x1",
  "name": "Retro Smiley Daze",
  "cat": "retro",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "retro-smiley-daze-4x1.webp",
  "bg": "retro-smiley-daze-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#ffe033",
  "c2": "#ffc400",
  "ink": "#1f1300",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "vintage-sepia-paper-4x1",
  "name": "Vintage Sepia Paper",
  "cat": "vintage",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "vintage-sepia-paper-4x1.webp",
  "bg": "vintage-sepia-paper-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#e6d3a8",
  "c2": "#d8c293",
  "ink": "#5a3a1c",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "vintage-rose-parlour-4x1",
  "name": "Vintage Rose Parlour",
  "cat": "vintage",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "vintage-rose-parlour-4x1.webp",
  "bg": "vintage-rose-parlour-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#ecd2cd",
  "c2": "#e0bbb5",
  "ink": "#8a3b47",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "vintage-old-postcard-4x1",
  "name": "Vintage Old Postcard",
  "cat": "vintage",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "vintage-old-postcard-4x1.webp",
  "bg": "vintage-old-postcard-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#f1e5ca",
  "c2": "#ead9b6",
  "ink": "#2b3a67",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "vintage-botanical-green-4x1",
  "name": "Vintage Botanical Green",
  "cat": "vintage",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "vintage-botanical-green-4x1.webp",
  "bg": "vintage-botanical-green-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#2d4636",
  "c2": "#223528",
  "ink": "#e9dcb5",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "vintage-tea-time-4x1",
  "name": "Vintage Tea Time",
  "cat": "vintage",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "vintage-tea-time-4x1.webp",
  "bg": "vintage-tea-time-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#f2efe6",
  "c2": "#c9d6e0",
  "ink": "#3d5a78",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "minimal-pure-white-4x1",
  "name": "Minimal Pure White",
  "cat": "minimal",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "minimal-pure-white-4x1.webp",
  "bg": "minimal-pure-white-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#fbfbfa",
  "c2": "#f0f0ee",
  "ink": "#222222",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "minimal-warm-greige-4x1",
  "name": "Minimal Warm Greige",
  "cat": "minimal",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "minimal-warm-greige-4x1.webp",
  "bg": "minimal-warm-greige-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#e6dfd4",
  "c2": "#ddd5c8",
  "ink": "#5d5347",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "minimal-sage-calm-4x1",
  "name": "Minimal Sage Calm",
  "cat": "minimal",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "minimal-sage-calm-4x1.webp",
  "bg": "minimal-sage-calm-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#d3dccd",
  "c2": "#c8d3c1",
  "ink": "#3f5441",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "minimal-soft-blush-4x1",
  "name": "Minimal Soft Blush",
  "cat": "minimal",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "minimal-soft-blush-4x1.webp",
  "bg": "minimal-soft-blush-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#f4e1de",
  "c2": "#eed3cf",
  "ink": "#9a565b",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "minimal-mono-black-4x1",
  "name": "Minimal Mono Black",
  "cat": "minimal",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "minimal-mono-black-4x1.webp",
  "bg": "minimal-mono-black-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#151515",
  "c2": "#0d0d0d",
  "ink": "#f0f0f0",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "modern-aurora-gradient-4x1",
  "name": "Modern Aurora Gradient",
  "cat": "modern",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "modern-aurora-gradient-4x1.webp",
  "bg": "modern-aurora-gradient-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#0e1030",
  "c2": "#3a2a8a",
  "ink": "#ffffff",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "modern-color-block-4x1",
  "name": "Modern Color Block",
  "cat": "modern",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "modern-color-block-4x1.webp",
  "bg": "modern-color-block-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#3b5bff",
  "c2": "#ffe14d",
  "ink": "#111111",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "modern-glass-lilac-4x1",
  "name": "Modern Glass Lilac",
  "cat": "modern",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "modern-glass-lilac-4x1.webp",
  "bg": "modern-glass-lilac-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#f1ecff",
  "c2": "#e0d6ff",
  "ink": "#4a3b8f",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "modern-cyber-mint-4x1",
  "name": "Modern Cyber Mint",
  "cat": "modern",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "modern-cyber-mint-4x1.webp",
  "bg": "modern-cyber-mint-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#06201f",
  "c2": "#0b3a36",
  "ink": "#7dffe0",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 },
 {
  "id": "modern-sunrise-duotone-4x1",
  "name": "Modern Sunrise Duotone",
  "cat": "modern",
  "n": 4,
  "w": 533,
  "h": 1600,
  "ov": "modern-sunrise-duotone-4x1.webp",
  "bg": "modern-sunrise-duotone-4x1-bg.jpg",
  "slots": [
   [
    0.045,
    0.0319,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.2544,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.4775,
    0.9118,
    0.2087
   ],
   [
    0.045,
    0.7013,
    0.9118,
    0.2087
   ]
  ],
  "c1": "#ff7a59",
  "c2": "#ff5f8a",
  "ink": "#ffffff",
  "ins": [
   0.0507,
   0.0338,
   0.0488,
   0.0919
  ]
 }
];

/* =========================================================
   [DATA] UKURAN (GRID) BINGKAI — dipakai photobooth.js (filter langkah Template) dan templates.js
   TSIZE   : kunci tata letak (LAY di photobooth.js) -> kategori ukuran bingkai
   tsizeOf : kategori ukuran sebuah template gambar (dari jumlah foto)
   Aturan: tata letak 3x1 HANYA menampilkan template 3x1; 2x2/3x2/4x2/1x1 menampilkan bingkai polos (frames-data.js).
   ========================================================= */
window.TSIZE = { p1: "1x1", s2: "2x1", p2: "2x1", s3: "3x1", s4: "4x1", g4: "2x2", l4: "2x2", d3: "3x2", d4: "4x2" };
window.TSIZE_PLAIN = ["1x1", "2x2", "3x2", "4x2"];
/* rev19c: template dengan lay (mis. "l4" = Life4Cuts) punya kategori sendiri "l4c" dan hanya tampil di tata letak itu */
window.tsizeOf = (t) => (t.lay ? "l4c" : { 1: "1x1", 2: "2x1", 3: "3x1", 4: "4x1" }[t.n]);
/* tfits(f, kunciLayout): apakah template gambar f boleh dipakai di tata letak itu */
window.tfits = (f, key) => (f.lay ? f.lay === key : window.tsizeOf(f) === window.TSIZE[key]);
window.TSIZE_LAY = { "1x1": "p1", "2x1": "s2", "3x1": "s3", "4x1": "s4", "2x2": "g4", "3x2": "d3", "4x2": "d4" };

/* [PENGECEKAN] template satu kelas (jumlah foto sama) wajib seukuran dan berjendela sama. Bila ada yang beda, muncul peringatan di Console. */
(function () {
    const ref = {};
    window.TIMG.forEach((t) => {
        const sig = JSON.stringify([t.w, t.h, t.slots]), key = t.n + (t.ref ? "r" : ""); // rev19: template dengan foto referensi (ref) punya ukuran sendiri
        if (!ref[key]) ref[key] = { sig, id: t.id };
        else if (ref[key].sig !== sig)
            console.warn('[Twinkle Cam] Template "' + t.id + '" beda ukuran/jendela dengan "' + ref[key].id + '" (kelas ' + t.n + ' foto). Hasil foto bisa bergeser.');
    });
})();
