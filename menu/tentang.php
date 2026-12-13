<?php
session_start();
$user = $_SESSION['user'] ?? null;
?>
<!doctype html>
<html lang="id">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Tentang Kami | Twinkle Cam</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link
            href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Pacifico&display=swap"
            rel="stylesheet"
        />
        <link rel="stylesheet" href="../assets/css/style.css" />
        <link rel="stylesheet" href="../assets/css/pages.css" />
        <link rel="manifest" href="../manifest.webmanifest" />
        <link rel="icon" href="../assets/images/logo.jpg" type="image/jpeg" />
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
    <body data-root="../">
        <header class="header" id="site-header">
            <!-- Cadangan statis: diganti otomatis oleh layout.js. Tampil hanya jika JavaScript gagal. -->
            <a href="../index.php" class="brand"><span class="brand__name">Twinkle Cam</span></a>
            <nav class="nav" style="position:static;visibility:visible;opacity:1;translate:none;flex-direction:row;padding:0;background:none;border:0"><a class="nav__link" href="../index.php">Beranda</a><a class="nav__link" href="../menu/menu.php">Riwayat Album</a><a class="nav__link" href="../menu/templates.php">Templates</a><a class="nav__link" href="../menu/photobooth.php">Photobooth</a></nav>
        </header>
        <noscript><p style="padding:1rem;text-align:center;color:#fff">Twinkle Cam membutuhkan JavaScript. Aktifkan JavaScript di browser-mu.</p></noscript>

        <!-- ISI: Tentang Kami (dipindah dari beranda). CSS: .about, .member (pages.css). -->
        <main class="page">
            <h1 class="page__title">Tentang Kami</h1>
            <p class="page__lead">Kenali Twinkle Cam dan tim di balik photobooth online ini.</p>
            <div class="about">
                <div class="about__story">
                    <p class="about__lead">Twinkle Cam lahir dari ide sederhana: foto bareng bestie harus semudah dan seseru di photobooth sungguhan, tanpa antre dan tanpa aplikasi tambahan.</p>
                    <p>Kami adalah tim mahasiswa yang membangun Twinkle Cam sebagai proyek PBL. Dimulai pada 2025, kami ingin semua orang bisa membuat foto dan live photo bergaya Y2K, Korea soft, sampai Life4Cuts langsung dari browser, dengan privasi tetap terjaga.</p>
                    <div class="about__vm">
                        <div><h3>Visi</h3><p>Menjadi photobooth online paling menyenangkan untuk mengabadikan momen bersama.</p></div>
                        <div><h3>Misi</h3><p>Menghadirkan bingkai dan filter yang selalu segar, proses yang cepat, serta foto yang tetap privat di perangkat pengguna.</p></div>
                    </div>
                </div>
                <div class="about__team">
                    <article class="member"><span class="member__ava" aria-hidden="true">A</span><h3>Anisa Putri</h3><p>Project Manager</p></article>
                    <article class="member"><span class="member__ava" aria-hidden="true">B</span><h3>Budi Santoso</h3><p>Backend Developer</p></article>
                    <article class="member"><span class="member__ava" aria-hidden="true">C</span><h3>Citra Lestari</h3><p>UI/UX Designer</p></article>
                    <article class="member"><span class="member__ava" aria-hidden="true">D</span><h3>Dimas Pratama</h3><p>Frontend Developer</p></article>
                    <article class="member"><span class="member__ava" aria-hidden="true">E</span><h3>Evelyn Wijaya</h3><p>Quality Assurance</p></article>
                </div>
                <p class="about__contact">Ada pertanyaan atau saran? Hubungi kami di <b>halo@twinklecam.example</b> atau Instagram <b>@twinklecam.id</b>.</p>
            </div>
        </main>
        <footer class="footer" id="site-footer"></footer>
        <script src="../assets/js/layout.js"></script>
    </body>
</html>
