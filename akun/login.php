<?php
session_start();
if (isset($_SESSION['user'])) {
    header('Location: ../index.php');
    exit;
}
?>
<!doctype html>
<html lang="id">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Login | Twinkle Cam</title>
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
        </script>
    </head>
    <body data-root="../">
        <header class="header" id="site-header">
            <!-- Cadangan statis: diganti otomatis oleh layout.js. Tampil hanya jika JavaScript gagal. -->
            <a href="../index.php" class="brand"><span class="brand__name">Twinkle Cam</span></a>
            <nav class="nav" style="position:static;visibility:visible;opacity:1;translate:none;flex-direction:row;padding:0;background:none;border:0"><a class="nav__link" href="../index.php">Beranda</a><a class="nav__link" href="../menu/menu.php">Riwayat Album</a><a class="nav__link" href="../menu/templates.php">Templates</a><a class="nav__link" href="../menu/photobooth.php">Photobooth</a></nav>
        </header>
        <noscript><p style="padding:1rem;text-align:center;color:#fff">Twinkle Cam membutuhkan JavaScript. Aktifkan JavaScript di browser-mu.</p></noscript>

        <!-- ISI: kartu login/sign up (tab Login | Sign Up). Logika: assets/js/login.js -->
        <main class="page auth auth--split">
            <!-- PANEL KIRI (merek): disembunyikan di HP -->
            <aside class="auth__brand" aria-hidden="true">
                <img src="../assets/images/logo.jpg" alt="" width="96" height="96" />
                <p class="auth__brandname">Twinkle Cam</p>
                <p class="auth__tagline">Foto strip estetik, langsung dari browser.</p>
            </aside>
            <!-- KARTU: judul + tombol ganti mode (tanpa tab). Logika: assets/js/login.js -->
            <div class="auth__card">
                <h1 class="auth__title" id="authTitle">Login</h1>
                <!-- FORM: kolom nama hanya tampil saat mode Daftar -->
                <form id="authForm" novalidate>
                    <label class="field" id="nameField" hidden
                        >Nama
                        <input type="text" id="name" autocomplete="name" placeholder="Nama panggilanmu" />
                    </label>
                    <label class="field"
                        >Email
                        <input type="email" id="email" autocomplete="email" placeholder="kamu@email.com" required />
                    </label>
                    <label class="field"
                        >Password
                        <span class="pass">
                            <input type="password" id="password" autocomplete="current-password" placeholder="Minimal 6 karakter" required />
                            <button class="pass__eye" id="passEye" type="button" aria-label="Tampilkan password" aria-pressed="false">👁</button>
                        </span>
                    </label>
                    <p class="form-error" id="formError" role="alert"></p>
                    <button class="btn btn--cta btn--block" type="submit" id="submitBtn">Login</button>
                </form>
                <div class="auth__or" aria-hidden="true"><span>ATAU</span></div>
                <!-- [FITUR] LOGIN / DAFTAR DENGAN GOOGLE: tombol dirender login.js (Google Identity Services). Email Google wajib terverifikasi. -->
                <div class="auth__google">
                    <div id="googleBtn" aria-label="Lanjutkan dengan Google"></div>
                    <p class="form-error" id="googleError" role="alert"></p>
                </div>
                <p class="auth__switch" id="authSwitch">
                    <span id="authSwitchText">Belum punya akun?</span>
                    <button type="button" id="authSwitchBtn" class="auth__switchbtn">Daftar sekarang!</button>
                </p>
                <p class="note">Email wajib diisi dan hanya dipakai untuk akunmu.</p>
            </div>
        </main>
        <footer class="footer" id="site-footer"></footer>
        <script src="../assets/js/layout.js"></script>
        <script src="../assets/js/config.js"></script>
        <script src="../assets/js/login.js"></script>
    </body>
</html>