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
        <main class="page auth">
            <div class="auth__card">
                <div class="tabs" role="tablist">
                    <button class="tab is-active" role="tab" data-mode="login" type="button">Login</button>
                    <button class="tab" role="tab" data-mode="signup" type="button">Sign Up</button>
                </div>
                <!-- [FITUR] LOGIN / SIGN UP DENGAN GOOGLE: tombol dirender login.js (Google Identity Services). Email Google wajib terverifikasi. -->
                <div class="auth__google">
                    <div id="googleBtn" aria-label="Lanjutkan dengan Google"></div>
                    <p class="form-error" id="googleError" role="alert"></p>
                </div>
                <div class="auth__or" aria-hidden="true"><span>atau pakai email</span></div>
                <!-- FORM: kolom nama hanya tampil saat mode Sign Up -->
                <form id="authForm" novalidate>
                    <label class="field" id="nameField" hidden
                        >Nama
                        <input type="text" id="name" autocomplete="name" placeholder="Nama panggilanmu" />
                    </label>
                    <label class="field"
                        >Email
                        <input
                            type="email"
                            id="email"
                            autocomplete="email"
                            placeholder="kamu@email.com"
                            required
                        />
                    </label>
                    <label class="field"
                        >Password
                        <input
                            type="password"
                            id="password"
                            autocomplete="current-password"
                            placeholder="Minimal 6 karakter"
                            required
                        />
                    </label>
                    <p class="form-error" id="formError" role="alert"></p>
                    <button class="btn btn--cta btn--block" type="submit" id="submitBtn">Login</button>
                </form>
                <p class="note">Email wajib diisi dan hanya dipakai untuk akunmu.</p>
            </div>
        </main>
        <footer class="footer" id="site-footer"></footer>
        <script src="../assets/js/layout.js"></script>
        <script src="../assets/js/config.js"></script>
        <script src="../assets/js/login.js"></script>
    </body>
</html>