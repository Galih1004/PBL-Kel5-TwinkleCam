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
window.tsizeOf = (t) => ({ 1: "1x1", 2: "2x1", 3: "3x1", 4: "4x1" })[t.n];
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
