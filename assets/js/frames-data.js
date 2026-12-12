/* =========================================================
   TWINKLE CAM — DATA BINGKAI POLOS (dipakai photobooth.js dan halaman Templates)
   Bingkai warna/pola ini cocok untuk tata letak KOTAK & BANYAK FOTO (1x1, 2x2, 3x2, 4x2).
   Tata letak strip (2x1, 3x1, 4x1) memakai template gambar (template-images.js).
   bg/fg = warna, pat = pola (digambar di photobooth.js fungsi back()), ink = warna teks.
   Tambah bingkai = tambah satu objek di bawah (id harus unik).
   ========================================================= */
window.TFRAMES=[
 {id:'f-permen',name:'Permen',bg:'#ffb3d6',fg:'#ffffff',pat:'dots',ink:'#2d1b69'},
 {id:'f-koran',name:'Koran',bg:'#e8e0cc',fg:'#8a8272',pat:'news',ink:'#1e1a14'},
 {id:'f-buku-tulis',name:'Buku tulis',bg:'#fffdf2',fg:'#7ab8ff',pat:'notes',ink:'#2d1b69'},
 {id:'f-film',name:'Film',bg:'#15121c',fg:'#f5f0e1',pat:'film',ink:'#f5f0e1'},
 {id:'f-holo',name:'Holo',bg:'#d9c8ff',fg:'#fff',pat:'holo',ink:'#2d1b69'},
 {id:'f-langit-bintang',name:'Langit bintang',bg:'#241a5e',fg:'#ffe14d',pat:'sky',ink:'#fff8d6'},
 {id:'f-pelangi',name:'Pelangi',bg:'#fff',fg:'',pat:'rainbow',ink:'#2d1b69'},
 {id:'f-mentega',name:'Mentega',bg:'#ffe27a',fg:'#ffc21a',pat:'stripes',ink:'#2d1b69'},
 {id:'f-mint',name:'Mint',bg:'#9debd2',fg:'#ffffff',pat:'stars',ink:'#2d1b69'},
 {id:'f-anggur',name:'Anggur',bg:'#b9a6ff',fg:'#ffffff',pat:'hearts',ink:'#2d1b69'},
 {id:'f-piknik',name:'Piknik',bg:'#ffffff',fg:'#ff9cc0',pat:'checker',ink:'#2d1b69'},
 {id:'f-polaroid',name:'Polaroid',bg:'#fbf7ee',fg:'',pat:'none',ink:'#2d1b69'},
 {id:'f-denim',name:'Denim',bg:'#4a6fa5',fg:'',pat:'denim',ink:'#fff8e0'},
 {id:'f-surat-jadul',name:'Surat jadul',bg:'#f1e6c8',fg:'',pat:'mail',ink:'#4a3b22'},
 {id:'f-heartline',name:'Heartline',bg:'#ffd1e3',fg:'',pat:'heart',ink:'#b0143f'},
 {id:'f-ulang-tahun',name:'Ulang tahun',bg:'#fff6d6',fg:'',pat:'party',ink:'#2d1b69'},
 {id:'f-lebaran',name:'Lebaran',bg:'#0f5c3a',fg:'',pat:'raya',ink:'#ffe9a8'},
 {id:'f-natal',name:'Natal',bg:'#c62839',fg:'',pat:'xmas',ink:'#ffffff'},
 {id:'f-sakura',name:'Sakura',bg:'#ffe3ec',fg:'#ff8fb1',pat:'sakura',ink:'#7a1f45'},
 {id:'f-synthwave',name:'Synthwave',bg:'#1b1230',fg:'#3df5c8',pat:'grid',ink:'#3df5c8'},
 {id:'f-senja',name:'Senja',bg:'#ff8a7a',fg:'#ffe29a',pat:'sunset',ink:'#2d1b4e'},
 {id:'f-ombak',name:'Ombak',bg:'#d7f1ff',fg:'#4aa8e0',pat:'waves',ink:'#0f3a5c'},
 /* Bingkai dengan GAMBAR LATAR (khusus 2x2, 3x2, 4x2). img = berkas di assets/images/frames/, sizes = ukuran yang menampilkannya.
    bg/fg = warna cadangan selagi gambar dimuat. Kotak foto digambar otomatis oleh photobooth di atas gambar. */
 {id:'fi-denim-bintang',name:'Denim Bintang',bg:'#1c2c52',fg:'#c9a24d',pat:'timg',ink:'#fff3cf',img:'images/frames/denim-bintang.jpg',sizes:['2x2','3x2','4x2']},
 {id:'fi-denim-galaxy',name:'Denim Galaxy',bg:'#1c2c52',fg:'#c9a24d',pat:'timg',ink:'#fff3cf',img:'images/frames/denim-galaxy.jpg',sizes:['2x2','3x2','4x2']},
 {id:'fi-gingham-merah',name:'Gingham Merah',bg:'#6e1414',fg:'#b9362f',pat:'timg',ink:'#ffeede',img:'images/frames/gingham-merah.jpg',sizes:['2x2','3x2','4x2']},
 {id:'fi-beludru-merah',name:'Beludru Merah',bg:'#5e0f12',fg:'#7a1a1c',pat:'timg',ink:'#ffe9d6',img:'images/frames/beludru-merah.jpg',sizes:['2x2','3x2','4x2']},
 {id:'fi-tirai-panggung',name:'Tirai Panggung',bg:'#4a4238',fg:'#7a6e5f',pat:'timg',ink:'#f7efe2',img:'images/frames/tirai-panggung.jpg',sizes:['2x2','3x2','4x2']},
 {id:'fi-garis-biru',name:'Garis Biru',bg:'#e9dfc8',fg:'#6f7fa6',pat:'timg',ink:'#1f2a44',img:'images/frames/garis-biru.jpg',sizes:['2x2','3x2','4x2']},
 {id:'fi-bintang-krem',name:'Bintang Krem',bg:'#f2eee4',fg:'#2a2a2a',pat:'timg',ink:'#1e1a14',img:'images/frames/bintang-krem.jpg',sizes:['2x2','3x2','4x2']},
 {id:'fi-bokeh-bintang',name:'Bokeh Bintang',bg:'#17171a',fg:'#4a4a52',pat:'timg',ink:'#ffffff',img:'images/frames/bokeh-bintang.jpg',sizes:['2x2','3x2','4x2']},
 {id:'fi-rajut-krem',name:'Rajut Krem',bg:'#efe6d4',fg:'#cdbd9f',pat:'timg',ink:'#5a4632',img:'images/frames/rajut-krem.jpg',sizes:['2x2','3x2','4x2']},
 {id:'fi-kayu-bintang',name:'Kayu Bintang',bg:'#3a2415',fg:'#6a4426',pat:'timg',ink:'#ffe9a8',img:'images/frames/kayu-bintang.jpg',sizes:['2x2','3x2','4x2']}
];
