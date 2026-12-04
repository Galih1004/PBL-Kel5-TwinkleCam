<?php
session_start();
$user = $_SESSION['user'] ?? null;
require_once dirname(__DIR__) . '/config/db.php';
/* Penjaga sisi server: hanya role admin (dibaca dari database) yang boleh melihat halaman ini. */
$me = $user ? currentUserRow($pdo) : null;
if (!$me || ($me['role'] ?? 'user') !== 'admin') {
    http_response_code($me ? 403 : 401);
    $isGuest = !$me;
    ?><!doctype html><html lang="id"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Akses ditolak | Twinkle Cam</title>
    <link rel="stylesheet" href="../assets/css/style.css"><link rel="stylesheet" href="../assets/css/pages.css">
    <script>try{document.documentElement.dataset.theme=localStorage.getItem("twinkle_theme")||"dark"}catch{document.documentElement.dataset.theme="dark"}</script></head>
    <body><main class="page"><section class="locked"><div class="locked__icon" aria-hidden="true">🔒</div>
    <h2><?= $isGuest ? 'Login dulu ya' : 'Khusus admin' ?></h2>
    <p><?= $isGuest ? 'Masuk dengan akun admin untuk membuka halaman ini.' : 'Akunmu tidak punya akses ke halaman ini.' ?></p>
    <a class="btn btn--cta" href="<?= $isGuest ? '../akun/login.php?next=admin' : '../index.php' ?>"><?= $isGuest ? 'Login / Sign Up' : 'Ke Beranda' ?></a></section></main></body></html><?php
    exit;
}
$user = $_SESSION['user']; $user['role'] = $me['role'];
?>
<!doctype html>
<html lang="id">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Admin | Twinkle Cam</title>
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

        <!-- ISI: Panel admin (HANYA BACA). Menampilkan jumlah foto tiap pengguna, bukan isi fotonya. Data: api/admin.php, logika: assets/js/admin.js -->
        <main class="page">
            <h1 class="page__title">Panel Admin</h1>
            <p class="page__lead">Lihat siapa saja yang memakai Twinkle Cam dan berlangganan membership. Admin hanya melihat jumlah foto, bukan fotonya.</p>

            <section class="ad-cards" id="adCards" aria-label="Ringkasan"></section>

            <form class="ad-filter" id="adFilter" role="search">
                <input type="search" id="adQ" placeholder="Cari nama atau email" aria-label="Cari pengguna" autocomplete="off" maxlength="80" />
                <select id="adPaket" aria-label="Filter paket">
                    <option value="">Semua paket</option>
                    <option value="bronze">Bronze</option>
                    <option value="silver">Silver</option>
                    <option value="gold">Gold</option>
                    <option value="platinum">Platinum</option>
                </select>
                <select id="adSort" aria-label="Urutkan">
                    <option value="foto">Paling sering (total foto)</option>
                    <option value="bulan">Foto bulan ini</option>
                    <option value="terakhir">Terakhir aktif</option>
                    <option value="bergabung">Terbaru bergabung</option>
                    <option value="nama">Nama A–Z</option>
                </select>
            </form>

            <div class="ad-table" id="adTable" role="table" aria-label="Daftar pengguna">
                <div class="ad-row ad-row--head" role="row">
                    <span role="columnheader">Pengguna</span><span role="columnheader">Paket</span>
                    <span role="columnheader" class="num">Total foto</span><span role="columnheader" class="num">Bulan ini</span>
                    <span role="columnheader">Terakhir aktif</span><span role="columnheader">Bergabung</span>
                </div>
                <div id="adBody"></div>
            </div>
            <p class="empty" id="adEmpty" hidden>Tidak ada pengguna yang cocok.</p>
            <p class="form-error" id="adError" role="alert"></p>
            <nav class="ad-pager" aria-label="Halaman">
                <button class="btn btn--outline btn--sm" id="adPrev" type="button">← Sebelumnya</button>
                <span id="adPage"></span>
                <button class="btn btn--outline btn--sm" id="adNext" type="button">Berikutnya →</button>
            </nav>
        </main>
        <footer class="footer" id="site-footer"></footer>
        <script src="../assets/js/layout.js"></script>
        <script src="../assets/js/admin.js"></script>
    </body>
</html>
