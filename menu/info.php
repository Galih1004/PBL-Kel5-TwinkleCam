<?php
session_start();
$user = $_SESSION['user'] ?? null;
?>
<!doctype html>
<html lang="id">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Bantuan &amp; Legal | Twinkle Cam</title>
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

        <!-- ISI: halaman Bantuan & Legal. Tujuan tautan footer: #faq #kontak #privasi #syarat #pedoman #disclaimer.
             Teks di bawah masih DRAFT untuk proyek PBL: sesuaikan sebelum dipakai sungguhan. -->
        <main class="page section--narrow">
            <h1 class="page__title">Bantuan &amp; Legal</h1>
            <p class="page__lead">Pertanyaan umum, kontak, dan ketentuan penggunaan Twinkle Cam.</p>

            <section id="faq" class="info-block">
                <h2>FAQ</h2>
                <details class="faq"><summary>Apakah Twinkle Cam gratis?</summary><p>Ya. Tamu bisa mengunduh hasil foto gratis 3 kali. Login untuk unduhan tanpa batas dan Riwayat Album.</p></details>
                <details class="faq"><summary>Apakah harus pasang aplikasi?</summary><p>Tidak. Twinkle Cam berjalan langsung di browser laptop, HP, maupun tablet.</p></details>
                <details class="faq"><summary>Ke mana fotoku disimpan?</summary><p>Foto diproses di perangkatmu dan tersimpan di browsermu. Foto yang kamu simpan ke Riwayat Album terhubung ke akunmu.</p></details>
                <details class="faq"><summary>Kamera tidak menyala, bagaimana?</summary><p>Pastikan kamu mengizinkan akses kamera di browser, tidak ada aplikasi lain yang sedang memakai kamera, lalu muat ulang halaman.</p></details>
                <details class="faq"><summary>Bagaimana foto bersama teman?</summary><p>Buka menu Foto bersama Teman, buat room, lalu bagikan kode room ke temanmu agar bisa bergabung.</p></details>
            </section>

            <section id="kontak" class="info-block">
                <h2>Kontak</h2>
                <p>Email: <b>halo@twinklecam.example</b><br />Instagram: <b>@twinklecam.id</b></p>
            </section>

            <section id="privasi" class="info-block">
                <h2>Kebijakan Privasi</h2>
                <p>Foto yang kamu ambil diproses di perangkatmu. Kami hanya menyimpan data akun (nama dan email) serta album yang kamu simpan saat login. Kami tidak menjual data pribadimu kepada pihak ketiga.</p>
            </section>

            <section id="syarat" class="info-block">
                <h2>Syarat &amp; Ketentuan</h2>
                <p>Dengan memakai Twinkle Cam, kamu setuju menggunakan layanan ini secara wajar, tidak menyalahgunakan akun atau fitur foto bersama, dan bertanggung jawab atas foto yang kamu buat dan bagikan.</p>
            </section>

            <section id="pedoman" class="info-block">
                <h2>Pedoman Komunitas</h2>
                <p>Hormati sesama pengguna. Jangan membagikan foto orang lain tanpa izin, dan jangan memakai Twinkle Cam untuk konten yang melecehkan, mengandung kekerasan, atau melanggar hukum.</p>
            </section>

            <section id="disclaimer" class="info-block">
                <h2>Disclaimer</h2>
                <p>Twinkle Cam adalah proyek PBL mahasiswa dan disediakan apa adanya. Hasil foto bergantung pada kamera dan perangkatmu. Kami tidak menjamin layanan selalu tersedia tanpa gangguan.</p>
            </section>
        </main>
        <footer class="footer" id="site-footer"></footer>
        <script src="../assets/js/layout.js"></script>
    </body>
</html>
