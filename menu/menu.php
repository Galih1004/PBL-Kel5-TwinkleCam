<?php
session_start();
$user = $_SESSION['user'] ?? null;
?>
<!doctype html>
<html lang="id">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Riwayat Album | Twinkle Cam</title>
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

        <!-- ISI: Riwayat Album. Khusus login (guest melihat panel #locked). Daftar #albumGrid dibuat album.js -->
        <main class="page">
            <h1 class="page__title">Riwayat Album</h1>
            <p class="page__lead">Foto dan live photo disimpan maksimal 2 minggu (14 hari), setelah itu otomatis disembunyikan.</p>
            <!-- PANEL TERKUNCI: tampil kalau belum login -->
            <section class="locked" id="locked" hidden>
                <div class="locked__icon" aria-hidden="true">🔒</div>
                <h2>Fitur ini khusus pengguna login</h2>
                <p>Anda harus login terlebih dahulu untuk melihat fitur ini</p>
                <a class="btn btn--cta" href="../akun/login.php?next=album">Login / Sign Up</a>
            </section>
            <div class="album-grid" id="albumGrid"></div>
            <div class="empty" id="empty" hidden>
                <p>Belum ada foto tersimpan.</p>
                <a href="photobooth.php" class="btn btn--cta">Mulai foto sekarang</a>
            </div>
            <!-- PENAMPIL HASIL: tab Foto/Video/GIF (#vTabs), unduh (#vSave), hapus (#vDel). Logika di album.js -->
            <dialog class="lightbox" id="viewer" aria-label="Lihat hasil">
                <div class="seg" id="vTabs" hidden></div>
                <img id="vImg" alt="Hasil dari album" /><video id="vVid" controls loop playsinline hidden></video>
                <div class="booth__controls">
                    <button class="btn btn--cta" id="vSave" type="button">Unduh</button>
                    <button class="btn btn--outline" id="vDel" type="button">Hapus</button>
                    <button class="btn btn--outline" id="vClose" type="button">Tutup</button>
                </div>
            </dialog>
        </main>
        <footer class="footer" id="site-footer"></footer>
        <script src="../assets/js/layout.js"></script>
        <script src="../assets/js/albumdb.js"></script>
        <script src="../assets/js/album.js"></script>
    </body>
</html>