<?php
session_start();
$user = $_SESSION['user'] ?? null;
?>
<!doctype html>
<html lang="id">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Bikin Momenmu Berkilau | Twinkle Cam</title>
        <meta name="description" content="Twinkle Cam: photobooth online gratis. Pilih tata letak, bingkai, dan filter, lalu simpan sebagai foto atau live photo. Foto diproses di perangkatmu." />
        <meta property="og:title" content="Twinkle Cam, photobooth online" />
        <meta property="og:description" content="Photobooth di browser dengan bingkai, filter, stiker, dan live photo." />
        <meta name="theme-color" content="#0e0a1a" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link
            href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Pacifico&display=swap"
            rel="stylesheet"
        />
        <link rel="stylesheet" href="assets/css/style.css" />
        <link rel="stylesheet" href="assets/css/pages.css" />
        <link rel="manifest" href="manifest.webmanifest" />
        <link rel="icon" href="assets/images/logo.jpg" type="image/jpeg" />
        <script>
            /* Terapkan tema tersimpan sebelum render agar tidak berkedip */
            try {
                document.documentElement.dataset.theme = localStorage.getItem("twinkle_theme") || "dark";
            } catch {
                document.documentElement.dataset.theme = "dark";
            }
            window.TC_PHP_USER = <?= json_encode($user, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>;
        </script>
    </head>
    <body data-root="">
        <!-- HEADER: kosong di sini, diisi otomatis oleh assets/js/layout.js (logo, menu, tombol Mulai foto, tema, login). Ubah menu di layout.js bagian PAGES / navLinks. -->
        
        <header class="header" id="site-header">
            <!-- Cadangan statis: diganti otomatis oleh layout.js. Tampil hanya jika JavaScript gagal. -->
            <a href="index.php" class="brand"><span class="brand__name">Twinkle Cam</span></a>
            <nav class="nav" style="position:static;visibility:visible;opacity:1;translate:none;flex-direction:row;padding:0;background:none;border:0"><a class="nav__link" href="index.php">Beranda</a><a class="nav__link" href="menu/menu.php">Riwayat Album</a><a class="nav__link" href="menu/templates.php">Templates</a><a class="nav__link" href="menu/photobooth.php">Photobooth</a></nav>
        </header>
        <noscript><p style="padding:1rem;text-align:center;color:#fff">Twinkle Cam membutuhkan JavaScript. Aktifkan JavaScript di browser-mu.</p></noscript>

        <!-- ============ ISI BERANDA (urutan dari atas ke bawah) ============ -->
        
        <main>
            <!-- [1] HERO: judul besar + tombol Mulai foto + kolase strip foto. CSS: .hero, .hero__title, .frame, .polaroid (pages.css). Animasi cetak foto: assets/js/main.js. -->
            
            <section class="hero" id="beranda">
                <div class="hero__text">
                    <!-- Teks kecil di atas judul (label) -->
                    
                    <p class="eyebrow">Photobooth online · tanpa aplikasi · gratis untuk pertama kali</p>
                    <h1 class="hero__title">
                        Photobooth online yang bikin
                        <span class="hero__accent">momenmu berkesan</span>
                    </h1>
                    <p class="hero__desc">
                        Ajak teman kalian, pilih tata letak dan bingkai favorit, lalu ambil foto. Hasilnya langsung jadi foto dan live photo yang siap kamu bagikan.
                    </p>
                    <div class="hero__cta">
                        <a href="menu/photobooth.php" class="btn btn--cta btn--glow">Mulai foto sekarang</a>
                        <a href="menu/photobooth.php?bersama=1" class="btn btn--outline">👫 Foto bersama Teman</a>
                        <a href="menu/templates.php" class="btn btn--outline">Lihat template</a>
                    </div>
                </div>
                <!-- Kolase kanan: 2 polaroid + 1 strip interaktif (#frame, klik = cetak ulang). Ganti foto: assets/images/selfiecontoh1-4.jpg -->
                
                <div class="hero__visual">
                    <span class="sparkle sparkle--1" aria-hidden="true">✦</span><span class="sparkle sparkle--2" aria-hidden="true">✦</span><span class="sparkle sparkle--3" aria-hidden="true">✦</span><span class="sparkle sparkle--4" aria-hidden="true">✦</span>
                    <figure class="polaroid polaroid--l" aria-hidden="true"><img src="assets/images/selfiecontoh1.jpg" alt="" /><figcaption>besties</figcaption></figure>
                    <figure class="polaroid polaroid--r" aria-hidden="true"><img src="assets/images/foto_selfiecontoh1.jpg" alt="" /><figcaption>Y2K glow</figcaption></figure>
                    <button class="frame" id="frame" type="button" aria-label="Klik untuk cetak ulang strip foto">
                        <span class="frame__photo"><img src="assets/images/selfiecontoh2.jpg" alt="Selfie berempat" /><span class="frame__flash" aria-hidden="true"></span></span>
                        <span class="frame__photo"><img src="assets/images/selfiecontoh3.jpg" alt="Selfie di taman" /><span class="frame__flash" aria-hidden="true"></span></span>
                        <span class="frame__photo"><img src="assets/images/selfiecontoh4.jpg" alt="Selfie pose hati" /><span class="frame__flash" aria-hidden="true"></span></span>
                        <span class="frame__caption">Twinkle Cam <span class="frame__spark" aria-hidden="true">✦</span></span>
                    </button>
                    
                </div>
            </section>

            <!-- [2] TICKER: teks nama filter/bingkai berjalan (CSS .ticker). Isi teks diulang 2x agar loop mulus. -->
            
            <div class="ticker" aria-hidden="true"><div class="ticker__track"><span>Y2K glow</span><span>Korea soft</span><span>Clean girl</span><span>Sinema</span><span>Polaroid</span><span>Film 90an</span><span>Golden hour</span><span>Neon</span><span>Dreamy</span><span>Mono</span><span>Pop</span><span>Life4Cuts</span><span>Bingkai koran</span><span>Langit bintang</span><span>Lebaran</span><span>Natal</span><span>Y2K glow</span><span>Korea soft</span><span>Clean girl</span><span>Sinema</span><span>Polaroid</span><span>Film 90an</span><span>Golden hour</span><span>Neon</span><span>Dreamy</span><span>Mono</span><span>Pop</span><span>Life4Cuts</span><span>Bingkai koran</span><span>Langit bintang</span><span>Lebaran</span><span>Natal</span></div></div>

            <!-- [3] STATISTIK: angka naik saat terlihat (data-count="..." dibaca main.js). Ubah angka di atribut data-count. -->
            
            <section class="stats" aria-label="Ringkasan">
                <div><b data-count="9">0</b><span>Tata letak</span></div>
                <div><b data-count="39">0</b><span>Bingkai</span></div>
                <div><b data-count="12">0</b><span>Filter tren</span></div>
                <div><b data-count="3">0</b><span>Format hasil</span></div>
            </section>

            <!-- [4] FITUR: 6 kartu (.fcard). Tiap kartu = ikon SVG + judul + deskripsi. -->
            
            <section class="section" id="fitur">
                <h2 class="section__title">Semua yang kamu butuh untuk satu sesi foto</h2>
                <div class="feat"><article class="fcard reveal"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg><h3>Tata letak fleksibel</h3><p>9 susunan: strip 2, 3, atau 4 foto, kotak 2×2, 4×2, polaroid, dan Life4Cuts.</p></article><article class="fcard reveal"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg><h3>Bingkai dan filter</h3><p>39 bingkai dan template (16 di antaranya bergambar landscape) serta 12 filter tren. Tiap tata letak menampilkan template yang pas dengan ukurannya.</p></article><article class="fcard reveal"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 14a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/></svg><h3>Stiker bisa digeser</h3><p>Tempel emoji, besarkan, putar, atau cubit dengan dua jari.</p></article><article class="fcard reveal"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/></svg><h3>Foto dan live photo</h3><p>Satu sesi menghasilkan foto dan live photo animasi siap bagikan.</p></article><article class="fcard reveal"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/></svg><h3>Kirim ke HP lewat QR</h3><p>Pindai QR, hasilnya mengalir langsung ke ponselmu.</p></article><article class="fcard reveal"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/></svg><h3>Privat dan Aman</h3><p>Foto diproses di perangkatmu. dan tersimpan di browsermu.</p></article></div>
            </section>

            <!-- [5] CARA PAKAI: 4 langkah (.step). -->
            
            <section class="section" id="cara-kerja">
                <h2 class="section__title">Cara pakai Twinkle Cam</h2>
                <ol class="steps">
                    <li class="step"><span class="step__no">1</span><h3>Pilih</h3><p>Tentukan tata letak dan timer 3 atau 5 detik.</p></li>
                    <li class="step"><span class="step__no">2</span><h3>Jepret</h3><p>Izinkan kamera, atur timer, dan semua foto diambil otomatis.</p></li>
                    <li class="step"><span class="step__no">3</span><h3>Hias</h3><p>Ganti bingkai, filter, stiker, dan tulisan. Pratinjau langsung berubah.</p></li>
                    <li class="step"><span class="step__no">4</span><h3>Simpan</h3><p>Tamu bisa unduh gratis 3x. Login untuk tanpa batas dan Riwayat Album.</p></li>
                </ol>
            </section>

            <!-- [6] FAQ: <details> bawaan browser (tanpa JS). Tambah pertanyaan = salin satu blok <details class="faq">. -->
            
            <section class="section section--narrow" id="faq">
                <h2 class="section__title">Pertanyaan umum</h2>
                <details class="faq reveal"><summary>Apakah Twinkle Cam gratis?</summary><p>Ya. Tamu bisa mencoba semua fitur dan mengunduh satu hasil. Login membuka unduhan tanpa batas dan Riwayat Album.</p></details><details class="faq reveal"><summary>Apakah fotoku diunggah ke server?</summary><p>Tidak. Foto diproses di browsermu. Hanya fitur Kirim ke HP yang memakai layanan penghubung (PeerJS) agar dua perangkat saling menemukan, file dikirim langsung antar perangkat.</p></details><details class="faq reveal"><summary>Kameranya tidak menyala, kenapa?</summary><p>Pastikan kamu mengizinkan akses kamera dan membuka web lewat HTTPS atau http://localhost, bukan file langsung dari folder. Tutup aplikasi lain yang memakai kamera.</p></details><details class="faq reveal"><summary>Kenapa album butuh login?</summary><p>Album menyimpan foto dan live photo di browser akunmu. Login memastikan setiap akun punya album sendiri.</p></details>
            </section>

            <!-- [7] AJAKAN PENUTUP (band) -->
             <section class="band reveal">
                <h2>Siap bergaya?</h2>
                <p>Buka kamera dan buat momen berkilau pertamamu sekarang.</p>
                <div class="hero__cta" style="justify-content:center">
                    <a href="menu/photobooth.php" class="btn btn--cta btn--glow">Mulai foto sekarang</a>
                    <a href="menu/photobooth.php?bersama=1" class="btn btn--outline">👫 Foto bersama Teman</a>
                </div>
            </section>
        </main>
        <!-- FOOTER: diisi otomatis oleh layout.js -->
        
        <footer class="footer" id="site-footer"></footer>
        <!-- SCRIPT: layout.js = header/footer/login/tema/toast/modal | tutorial.js = tutorial pengunjung baru | main.js = animasi & isi dinamis beranda -->
        
        <script src="assets/js/layout.js"></script>
        <script src="assets/js/tutorial.js"></script>
        <script src="assets/js/main.js"></script>
    </body>
</html>