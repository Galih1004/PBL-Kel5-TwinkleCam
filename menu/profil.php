<?php
session_start();
$user = $_SESSION['user'] ?? null;
?>
<!doctype html>
<html lang="id">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Profil | Twinkle Cam</title>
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

        <!-- ISI: Profil (khusus login). Data dari api/profil.php, riwayat foto dari albumdb.js. Logika: assets/js/profile.js -->
        <main class="page">
            <!-- PANEL TERKUNCI: tampil kalau belum login -->
            <section class="locked" id="locked" hidden>
                <div class="locked__icon" aria-hidden="true">🔒</div>
                <h2>Fitur ini khusus pengguna login</h2>
                <p>Anda harus login terlebih dahulu untuk melihat profil</p>
                <a class="btn btn--cta" href="../akun/login.php?next=profil">Login / Sign Up</a>
            </section>

            <div id="profil" hidden>
                <!-- KEPALA PROFIL: avatar, nama, email, lencana paket -->
                <section class="pf-head" aria-label="Profil">
                    <div class="pf-avatar" id="pfAvatar" aria-hidden="true"></div>
                    <div class="pf-id">
                        <h1 class="pf-name" id="pfName">Profil</h1>
                        <p class="pf-mail" id="pfMail"></p>
                        <p class="pf-meta"><span class="tier-badge" id="pfTier"></span><span id="pfSince"></span></p>
                    </div>
                    <a class="btn btn--outline pf-admin" id="pfAdmin" href="admin.php" hidden>Panel admin</a>
                </section>

                <!-- RINGKASAN PEMAKAIAN -->
                <section class="pf-stats" aria-label="Ringkasan">
                    <div class="pf-stat"><b id="stTotal">0</b><span>Total foto</span></div>
                    <div class="pf-stat"><b id="stMonth">0</b><span>Foto bulan ini</span></div>
                    <div class="pf-stat pf-stat--wide">
                        <b id="stQuota">0</b><span id="stQuotaLabel">Kapasitas album</span>
                        <div class="meter" aria-hidden="true"><i id="stBar"></i></div>
                    </div>
                </section>

                <div class="seg pf-tabs" role="tablist" aria-label="Bagian profil">
                    <button type="button" role="tab" id="tabBtnFoto" aria-pressed="true" aria-controls="tabFoto">Riwayat foto</button>
                    <button type="button" role="tab" id="tabBtnMember" aria-pressed="false" aria-controls="tabMember">Membership</button>
                </div>

                <!-- TAB RIWAYAT FOTO: koleksi per tata letak (klik untuk menyaring) + semua foto -->
                <section id="tabFoto" role="tabpanel">
                    <div class="boards" id="boards"></div>
                    <h2 class="pf-sub" id="gridTitle">Semua foto</h2>
                    <div class="album-grid" id="pfGrid"></div>
                    <div class="empty" id="pfEmpty" hidden>
                        <p>Belum ada foto tersimpan.</p>
                        <a href="photobooth.php" class="btn btn--cta">Mulai foto sekarang</a>
                    </div>
                    <p class="pf-note">Penyimpanan album maksimal 2 minggu (14 hari), setelah itu foto otomatis disembunyikan. <a href="menu.php">Kelola dan hapus foto di Riwayat Album →</a></p>
                </section>

                <!-- TAB MEMBERSHIP: Bronze → Silver → Gold → Platinum -->
                <section id="tabMember" role="tabpanel" hidden>
                    <div class="plan-now" id="planNow"></div>
                    <div class="plans" id="plans"></div>
                    <p class="pf-note">Mode simulasi: pembayaran belum tersambung, jadi paket langsung aktif 30 hari setelah dipilih.</p>
                </section>
            </div>

            <!-- PENAMPIL FOTO -->
            <dialog class="lightbox" id="pfViewer" aria-label="Lihat foto">
                <img id="pfImg" alt="Foto dari riwayat" />
                <div class="booth__controls">
                    <button class="btn btn--cta" id="pfSave" type="button">Unduh</button>
                    <button class="btn btn--outline" id="pfClose" type="button">Tutup</button>
                </div>
            </dialog>
        </main>
        <footer class="footer" id="site-footer"></footer>
        <script src="../assets/js/layout.js"></script>
        <script src="../assets/js/vendor/qrcode.js"></script>
        <script src="../assets/js/albumdb.js"></script>
        <script src="../assets/js/profile.js"></script>
    </body>
</html>
