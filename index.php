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
    <body data-root="" data-footer-nav="off">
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
                <div class="feat"><article class="fcard reveal"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg><h3>Tata letak fleksibel</h3><p>9 susunan: strip 2, 3, atau 4 foto, kotak 2×2, 4×2, polaroid, dan Life4Cuts.</p></article><article class="fcard reveal"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg><h3>Bingkai dan filter</h3><p>banyak bingkai dan template, serta 12 filter yang sedang tren. Tiap tata letak menampilkan template yang pas dengan ukurannya.</p></article><article class="fcard reveal"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 14a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/></svg><h3>Stiker interaktif</h3><p>Tambahkan emoji, atur ukuran, putar, atau ubah posisinya sesukamu.</p></article><article class="fcard reveal"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/></svg><h3>Foto dan live photo</h3><p>Satu sesi menghasilkan foto dan live photo animasi siap bagikan.</p></article><article class="fcard reveal"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg><h3>Privat dan Aman</h3><p>Foto diproses di perangkatmu. dan tersimpan di browsermu.</p></article></div>
            </section>

            <!-- [5] CARA PAKAI: 4 langkah (.step). -->
            
            <section class="section" id="cara-kerja">
                <h2 class="section__title">Cara pakai Twinkle Cam</h2>
                <ol class="steps">
                    <li class="step"><span class="step__no">1</span><h3>Pilih</h3><p>Tentukan tata letak dan timer 3 atau 5 detik.</p></li>
                    <li class="step"><span class="step__no">2</span><h3>Ambil foto</h3><p>Izinkan kamera, atur timer, dan semua foto diambil otomatis.</p></li>
                    <li class="step"><span class="step__no">3</span><h3>Hias</h3><p>Ganti bingkai, filter, stiker, dan tulisan. Pratinjau langsung berubah.</p></li>
                    <li class="step"><span class="step__no">4</span><h3>Simpan</h3><p>Tamu bisa unduh gratis 3x. Login untuk tanpa batas dan Riwayat Album.</p></li>
                </ol>
            </section>

            <!-- [6] TENTANG KAMI (data dummy): cerita singkat, visi misi, dan tim. CSS: .about (pages.css). -->

            <section class="section" id="tentang">
                <h2 class="section__title">Tentang Kami</h2>
                <div class="about">
                    <div class="about__story reveal">
                        <p class="about__lead">Twinkle Cam lahir dari ide sederhana: foto bareng bestie harus semudah dan seseru di photobooth sungguhan, tanpa antre dan tanpa aplikasi tambahan.</p>
                        <p>Kami adalah tim mahasiswa yang membangun Twinkle Cam sebagai proyek PBL. Dimulai pada 2025, kami ingin semua orang bisa membuat foto dan live photo bergaya Y2K, Korea soft, sampai Life4Cuts langsung dari browser, dengan privasi tetap terjaga.</p>
                        <div class="about__vm">
                            <div><h3>Visi</h3><p>Menjadi photobooth online paling menyenangkan untuk mengabadikan momen bersama.</p></div>
                            <div><h3>Misi</h3><p>Menghadirkan bingkai dan filter yang selalu segar, proses yang cepat, serta foto yang tetap privat di perangkat pengguna.</p></div>
                        </div>
                    </div>
                    <div class="about__team">
                        <article class="member reveal"><span class="member__ava" aria-hidden="true">A</span><h3>Anisa Putri</h3><p>Project Manager</p></article>
                        <article class="member reveal"><span class="member__ava" aria-hidden="true">B</span><h3>Budi Santoso</h3><p>Backend Developer</p></article>
                        <article class="member reveal"><span class="member__ava" aria-hidden="true">C</span><h3>Citra Lestari</h3><p>UI/UX Designer</p></article>
                        <article class="member reveal"><span class="member__ava" aria-hidden="true">D</span><h3>Dimas Pratama</h3><p>Frontend Developer</p></article>
                        <article class="member reveal"><span class="member__ava" aria-hidden="true">E</span><h3>Evelyn Wijaya</h3><p>Quality Assurance</p></article>
                    </div>
                    <p class="about__contact reveal">Ada pertanyaan atau saran? Hubungi kami di <b>halo@twinklecam.example</b> atau Instagram <b>@twinklecam.id</b>.</p>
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