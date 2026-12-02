<?php
session_start();
$user =$_SESSION['user'] ?? null;
?>
<!doctype html>
<html lang="id">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Photobooth | Twinkle Cam</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link
            href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@800&family=Caveat:wght@700&family=Fredoka:wght@600;700&family=Outfit:wght@400;500;600;700;800&family=Pacifico&display=swap"
            rel="stylesheet"
        />
        <link rel="stylesheet" href="../assets/css/style.css" />
        <link rel="stylesheet" href="../assets/css/pages.css" />
        <link rel="manifest" href="../manifest.webmanifest" />
        <meta name="theme-color" content="#0e0a1a" />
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
    <body data-root="../" data-view="setup">
        <!-- HEADER: diisi otomatis oleh assets/js/layout.js -->
        <header class="header" id="site-header"></header>

        <!-- ======= ALUR PHOTOBOOTH: 5 langkah dalam satu halaman =======
             Perpindahan langkah lewat hash URL (#/setup, #/template, #/shoot, #/edit, #/result, #/terima/ID).
             Router ada di assets/js/photobooth.js (function route, const VIEWS).
             Setiap langkah = satu <section id="v-..."> di bawah. -->
        <main class="page flow">
            <!-- STEPPER (indikator langkah): jumlah <li> harus sama dengan langkah utama di VIEWS. Warna aktif/selesai diatur route(). -->
            <ol class="stepper" id="steps" aria-label="Langkah">
                <li><b>1</b><span>Pilih</span></li><li><b>2</b><span>Template</span></li><li><b>3</b><span>Jepret</span></li><li><b>4</b><span>Hias</span></li><li><b>5</b><span>Simpan</span></li>
            </ol>
            <!-- PERINGATAN: muncul hanya jika halaman dibuka lewat file:// (kamera sering diblokir). -->
            <div class="notice" id="fileNote" hidden><span>Kamu membuka web langsung dari folder, jadi kamera sering diblokir browser. Jalankan <code>php -S localhost:3000 router.php</code> di terminal, lalu buka <code>http://localhost:3000</code>.</span><button class="btn btn--outline btn--sm" type="button" onclick="this.parentNode.hidden=true">Tutup</button></div>

            <!-- ===== LANGKAH 1: PILIH TATA LETAK + TIMER =====
                 #lays diisi buildLays() (photobooth.js). Data tata letak: const LAY. Panel kanan = ringkasan (#sumPrev, #sumName). -->
            <section id="v-setup" class="view" hidden>
                <div class="pagehead"><h1>Pilih tata letak</h1><p>Tentukan susunan fotomu dan timernya. Bingkai, filter, dan stiker bisa diubah nanti di langkah Hias.</p></div>
                <div class="setup">
                    <div class="card"><div class="lays" id="lays"></div><div id="tpls" hidden></div></div>
                    <aside class="card summary">
                        <div class="lbl">Pilihanmu</div>
                        <div class="sum-prev" id="sumPrev"></div>
                        <h2 id="sumName"></h2><p class="muted" id="sumInfo"></p>
                        <div class="lbl">Timer jepret</div>
                        <div class="seg" role="group" aria-label="Timer"><button type="button" data-timer="3">3 detik</button><button type="button" data-timer="5">5 detik</button></div>
                        <button class="btn btn--cta btn--block" data-go="template">Lanjut pilih template</button>
                    </aside>
                </div>
                <div class="actions"><button class="btn btn--outline" data-go="home">Kembali ke beranda</button></div>
            </section>

            <!-- ===== LANGKAH 2: PILIH TEMPLATE (BINGKAI) =====
                 Kartu #tplFav (5 template favorit) dan #tplMore (bingkai lain) diisi buildTemplates(). Pratinjau memakai foto contoh. Data bingkai: const FR. -->
            <section id="v-template" class="view" hidden>
                <div class="pagehead"><h1>Pilih template</h1><p>Hanya template yang cocok dengan tata letakmu yang tampil. Angka di kotak = urutan pengambilan foto.</p></div>
                <div class="setup">
                    <div class="card">
                        <p class="muted" id="tplSizeNote"></p>
                        <h3 class="grp">Template favorit</h3><div class="tplgrid" id="tplFav"></div>
                        <h3 class="grp">Template gambar <span class="grp-note">hasil persis seperti gambar template</span></h3><div class="tplgrid" id="tplTi"></div>
                        <h3 class="grp">Bingkai lainnya</h3><div class="tplgrid" id="tplMore"></div>
                    </div>
                    <aside class="card summary">
                        <div class="lbl">Pratinjau</div>
                        <div class="sum-prev tall" id="tplPrev"></div>
                        <h2 id="tplName"></h2><p class="muted" id="tplInfo"></p>
                        <input type="file" id="bgFile" accept="image/png,image/jpeg,image/webp" hidden>
                        <p class="muted tiny" id="tplKeep" hidden>Foto yang sudah kamu ambil tetap dipakai. Hanya template yang sesuai ukuran tampil di sini.</p>
                        <button class="btn btn--cta btn--block" id="tplGo" data-go="shoot">Lanjut ke kamera</button>
                        <button class="btn btn--outline btn--block" id="tplBack" data-go="setup">Ganti tata letak</button>
                    </aside>
                </div>
            </section>

            <!-- ===== LANGKAH 3: JEPRET =====
                 Kiri: kamera (#cam, video #video, hitung mundur #count, chip timer #camTimer, info "Foto x dari n" #camStat, pesan kamera #hint).
                 Kanan: pratinjau template (#liveCv), timer 3/5 detik, tombol Mulai jepret (#btnAuto). Logika: shoot() dan auto() di photobooth.js. -->
            <section id="v-shoot" class="view" hidden>
                <div class="shoot">
                    <div class="card">
                        <!-- AREA KAMERA: semua overlay (hitung mundur, kilatan #flash, ide pose #pose, tombol Batal) berada DI DALAM kotak ini -->
                        <div class="cam" id="cam">
                            <video id="video" autoplay playsinline muted></video>
                            <div id="hint"><strong>Kamera belum aktif</strong><span>Izinkan akses saat browser meminta, atau pakai Foto contoh.</span></div>
                            <button class="btn btn--outline btn--sm" id="btnCancel" type="button">Batal</button><div id="pose"></div><div id="count" aria-live="assertive"><svg class="ring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/></svg><b id="countNum"></b></div><button class="camtimer" id="camTimer" type="button" aria-label="Ganti timer">Timer 3 dtk</button><div class="camstat" id="camStat" aria-live="polite"></div><div id="flash"></div>
                        </div>
                        <div class="row">
                            <select id="camSel" aria-label="Pilih kamera" hidden></select>
                            <button class="btn btn--outline btn--sm" id="btnCam">Nyalakan kamera</button>
                            <button class="btn btn--outline btn--sm" id="btnSample" type="button">Foto contoh</button>
                            <!-- [FITUR] UNDANG TEMAN: ruang foto bersama (room). Hanya aktif jika tata letak 2 foto atau lebih. Logika: bagian "FOTO BERSAMA" di photobooth.js -->
                            <button class="btn btn--outline btn--sm" id="btnInvite" type="button">👫 Undang teman</button>
                            <button class="chip" type="button" id="btnTips" aria-pressed="true">Ide pose: nyala</button>
                            <button class="chip" type="button" id="btnMirror" aria-pressed="true">Cermin: nyala</button>
                        </div>
                    </div>
                    <div class="card side">
                        <div class="between"><h2>Foto kamu</h2><span class="muted" id="prog">0/0</span></div>
                        <div class="bar2"><i id="barI"></i></div>
                        <!-- PRATINJAU TEMPLATE LANGSUNG: foto muncul di template setiap selesai diambil. Tombol ↻ per foto dibuat renderLive() di photobooth.js -->
                        <div class="live"><div class="livewrap"><canvas id="liveCv" aria-label="Pratinjau hasil di template"></canvas><div id="liveBtns"></div></div></div>
                        <p class="muted tiny roomnote" id="roomNote" hidden></p>
                        <div class="between"><h3>Timer</h3><div class="seg"><button data-timer="3">3 detik