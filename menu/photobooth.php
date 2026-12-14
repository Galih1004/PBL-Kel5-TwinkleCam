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
        <header class="header" id="site-header">
            <!-- Cadangan statis: diganti otomatis oleh layout.js. Tampil hanya jika JavaScript gagal. -->
            <a href="../index.php" class="brand"><span class="brand__name">Twinkle Cam</span></a>
            <nav class="nav" style="position:static;visibility:visible;opacity:1;translate:none;flex-direction:row;padding:0;background:none;border:0"><a class="nav__link" href="../index.php">Beranda</a><a class="nav__link" href="../menu/menu.php">Riwayat Album</a><a class="nav__link" href="../menu/templates.php">Templates</a><a class="nav__link" href="../menu/photobooth.php">Photobooth</a></nav>
        </header>
        <noscript><p style="padding:1rem;text-align:center;color:#fff">Twinkle Cam membutuhkan JavaScript. Aktifkan JavaScript di browser-mu.</p></noscript>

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
                    <div class="card shoot-cam">
                        <div class="orient-warn" id="hostOrientWarn" role="alert" hidden>
                            <span class="orient-warn__ico" aria-hidden="true">📱↻</span>
                            <div>
                                <strong>Posisi kamera harus landscape!</strong>
                                <span>Putar perangkatmu ke posisi horizontal (miring) agar foto bersama sesuai frame.</span>
                            </div>
                        </div>
                        <!-- AREA KAMERA: semua overlay (hitung mundur, kilatan #flash, tombol Batal) berada DI DALAM kotak ini -->
                        <div class="cam" id="cam">
                            <video id="video" autoplay playsinline muted></video>
                            <div id="hint"><strong>Kamera belum aktif</strong><span>Izinkan akses saat browser meminta.</span></div>
                            <button class="btn btn--outline btn--sm" id="btnCancel" type="button">Batal</button><div id="count" aria-live="assertive"><svg class="ring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/></svg><b id="countNum"></b></div><button class="camtimer" id="camTimer" type="button" aria-label="Ganti timer">Timer 3 dtk</button><div class="camstat" id="camStat" aria-live="polite"></div><div id="flash"></div>
                        </div>
                        <div class="shoot-controls">
                            <button class="btn btn--cta" id="btnAuto" disabled>Mulai foto</button>
                            <button class="btn btn--outline" id="btnReset" type="button">Ulang semua foto</button>
                        </div>
                        <div class="row shoot-sub">
                            <select id="camSel" aria-label="Pilih kamera" hidden></select>
                            <button class="btn btn--outline btn--sm" id="btnCam">Nyalakan kamera</button>
                            <!-- [FITUR] UNDANG TEMAN: ruang foto bersama (room). Hanya aktif jika tata letak 2 foto atau lebih. Logika: bagian "FOTO BERSAMA" di photobooth.js -->
                            <button class="btn btn--outline btn--sm" id="btnInvite" type="button">👫 Undang teman</button>
                            <button class="chip" type="button" id="btnMirror" aria-pressed="true">Cermin: nyala</button>
                        </div>
                    </div>
                    <div class="card side">
                        <div class="between"><h2>Foto kamu</h2><span class="muted" id="prog">0/0</span></div>
                        <div class="bar2"><i id="barI"></i></div>
                        <!-- PRATINJAU TEMPLATE LANGSUNG: foto muncul di template setiap selesai diambil. Tombol ↻ per foto dibuat renderLive() di photobooth.js -->
                        <div class="live"><div class="livewrap"><canvas id="liveCv" aria-label="Pratinjau hasil di template"></canvas><div id="liveBtns"></div></div></div>
                        <p class="muted tiny roomnote" id="roomNote" hidden></p>
                        <div class="roomswap" id="roomSwapBox" hidden>
                            <span class="tiny muted" id="roomSwapHint">Tukar posisi foto (klik 2 nomor):</span>
                            <ol class="rs-plan rs-plan--sm" id="roomSwapPlan" aria-label="Tukar posisi foto"></ol>
                        </div>
                        <div class="between"><h3>Timer</h3><div class="seg"><button data-timer="3">3 detik</button><button data-timer="5">5 detik</button></div></div>
                    </div>
                </div>
                <div class="actions"><button class="btn btn--outline" data-go="template">← Template</button><button class="btn btn--cta" id="btnNext" data-go="edit" disabled>Lanjut hias →</button></div>
            </section>

  <!-- ===== LANGKAH 4: HIAS =====
                 Kiri: pratinjau hasil (canvas #strip). Kanan: tab (#tabs) + pilihan (#opts). Tab didefinisikan di const TABS, isinya di buildOpts(). -->
  
<section id="v-edit" class="view" hidden>
    <div class="stage"><canvas id="strip" aria-label="Pratinjau hasil"></canvas></div>
    <div class="panel card">
      <div class="row" style="margin:0 0 .8rem"><button class="btn btn--outline btn--sm" data-go="template" type="button">Ganti template</button></div>
      <div class="chips" id="tabs"></div>
      <div class="opts" id="opts"></div>
      <div class="actions in"><button class="btn btn--outline btn--sm" data-go="shoot">← Foto</button><button class="btn btn--cta" data-go="result">Simpan hasil →</button></div>
    </div>
  </section>

  <!-- ===== LANGKAH 5: SIMPAN =====
                 Hasil: Foto PNG (#out, ukuran #size) dan Live photo animasi (#gifBox). Tombol unduh dibatasi gate() (batas guest). Simpan album butuh login. -->
  
<section id="v-result" class="view" hidden>
    <div class="pagehead"><h1>Hasil kamu siap! </h1><p>Unduh sesukamu, simpan ke album, atau bagikan ke teman.</p></div>
    <p class="result-status" id="resultStatus" role="status" aria-live="polite" hidden></p>
    <div class="results">
      <figure class="card"><figcaption>Foto</figcaption><div class="gifbox"><img id="out" alt="Hasil foto"></div>
        <label class="size">Ukuran unduhan <select id="size"><option value="0">Asli, paling tajam (untuk layar)</option><option value="600x1800">Strip 2×6 inci (600×1800)</option><option value="1200x1800">Kartu 4R / 4×6 inci (1200×1800)</option><option value="900x1200">Kartu 3×4 inci (900×1200)</option></select></label>
        <div class="row"><button class="btn btn--cta btn--sm" id="btnSave">Unduh PNG</button><button class="btn btn--outline btn--sm" id="btnShare">Bagikan</button></div></figure>
      <figure class="card"><figcaption>Live photo</figcaption><div class="gifbox" id="gifBox"></div>
        <div class="row"><button class="btn btn--cta btn--sm" id="btnGif" disabled>Unduh live photo</button></div></figure>
    </div>
    <p class="hint2 limit" id="limitHint"></p>
    <div class="actions center"><button class="btn btn--cta btn--sm" id="btnQR">Kirim ke HP (QR)</button><button class="btn btn--outline btn--sm" data-go="edit">← Edit lagi</button><button class="btn btn--outline btn--sm" id="btnAlbum">Simpan ke album</button><button class="btn btn--outline btn--sm" data-go="album">Lihat album</button><button class="btn btn--cta btn--sm" id="btnNew">Foto baru </button></div>
  </section>

  <!-- ===== HALAMAN PENERIMA (dibuka dari QR di HP): menerima foto/video/GIF langsung dari perangkat lain (PeerJS) ===== -->
  
<section id="v-terima" class="view" hidden>
    <div class="pagehead"><h1>Terima foto</h1><p id="recvStat" class="qrstat">Menghubungkan…</p></div>
    <div class="bar2"><i id="recvBar"></i></div>
    <div class="results" id="recvItems" style="margin-top:16px"></div>
    <p class="hint2">Di iPhone: kalau tombol Simpan tidak langsung menyimpan, tekan lama gambarnya lalu pilih "Simpan ke Foto".</p>
    <div class="actions"><button class="btn btn--outline" data-go="home">Ke beranda</button><button class="btn btn--cta" data-go="setup">Foto sendiri </button></div>
  </section>

  
        </main>
        <footer class="footer" id="site-footer"></footer>
        <!-- POP-UP KIRIM KE HP: QR + tautan. Logika: openQR() dan serve() di photobooth.js (pustaka vendor/qrcode.js, peerjs.min.js) -->
        
<dialog class="lightbox" id="resZoomModal" aria-label="Perbesar pratinjau hasil">
  <img id="resZoomImg" alt="Pratinjau hasil diperbesar">
  <div class="booth__controls">
    <button class="btn btn--outline" id="resZoomClose" type="button">Tutup</button>
  </div>
</dialog>

<!-- ===== UNDANG TEMAN (room foto bersama) =====
     Sisi pengundang: panel (#roomPanel: pilih jumlah teman -> QR/lobby) + chat (#chatFab, #chatPanel). Logika: room-host.js.
     Teman TIDAK membuka halaman ini: QR mengarah ke menu/gabung.php (antarmuka khusus HP). -->
<div id="roomPanel" class="sheet" role="dialog" aria-modal="true" aria-labelledby="rsTitle">
  <div class="card qr room">
    <button class="rp-x" id="rpClose" type="button" aria-label="Tutup panel">✕</button>

    <!-- LANGKAH A: pilih jumlah teman (menentukan jumlah foto/grid) -->
<!-- Pilih jumlah teman -->
<section id="roomSetup">
      <h2 id="rsTitle">Undang teman</h2>
      <div class="chips" id="rsChips" role="group" aria-label="Jumlah teman"></div>
      <div class="chips" id="rsLays" role="group" aria-label="Variasi grid"></div>
      <p class="rs-sum"><b id="rsSummary"></b></p>
      <ol class="rs-plan" id="rsPlan" aria-label="Urutan foto"></ol>
      <p class="tiny muted">1 teman (2×1) · 3 teman (2×2 / 4×1) · 5 teman (3×2) · 7 teman (4×2).</p>
      <p class="tiny warn" id="rsWarn" hidden>Foto yang sudah kamu ambil akan dihapus karena jumlah foto berubah.</p>
      <button class="btn btn--cta" id="rsCreate" type="button">Buat room &amp; tampilkan QR</button>
    </section>

    <!-- LANGKAH B: lobby. QR + daftar teman + tombol mulai -->
<section id="roomLobby" hidden>
      <h2 id="roomTitle">Room siap, ajak temanmu</h2>
      <p class="muted">Minta temanmu memindai QR ini dari HP (atau kirim link-nya). Kamu bisa memilih template sambil menunggu teman masuk.</p>
      <canvas id="roomCanvas" width="280" height="280" aria-label="Kode QR undangan"></canvas>
      <p class="qrstat" id="roomStat">Menyiapkan…</p>
      <div class="row"><input type="text" id="roomLink" readonly aria-label="Link undangan"><button class="btn btn--outline btn--sm" id="roomCopy" type="button">Salin link</button></div>
      <p class="rs-count" id="roomCount">0 teman masuk</p>
      <div class="rs-swapbox">
        <p class="tiny muted" id="rlPlanHint">Susunan posisi foto (ketuk 2 nomor untuk tukar posisi):</p>
        <ol class="rs-plan" id="rlPlan" aria-label="Susunan posisi foto"></ol>
      </div>
      <div class="rs-req" id="rlSwapReq" hidden role="alert">
        <p id="rlSwapReqText"></p>
        <div class="row">
          <button class="btn btn--cta btn--sm" id="rlSwapAccept" type="button">Terima</button>
          <button class="btn btn--outline btn--sm" id="rlSwapReject" type="button">Tolak</button>
        </div>
      </div>
      <ul class="rs-roster" id="rsRoster" aria-live="polite"></ul>
      <button class="btn btn--outline btn--block" id="roomPickTpl" type="button">🎨 Pilih template dulu →</button>
      <button class="btn btn--cta" id="roomStart" type="button" disabled>Menunggu teman…</button>
      <div class="row" style="justify-content:center"><button class="btn btn--outline btn--sm" id="roomChat" type="button">💬 Buka chat</button><button class="btn btn--outline btn--sm" id="roomChange" type="button">Ubah jumlah</button><button class="btn btn--outline btn--sm" id="roomEnd" type="button">Akhiri room</button></div>
      <p class="tiny muted">Jangan tutup halaman ini selama foto bersama. Foto tidak diunggah ke server; PeerJS hanya mempertemukan perangkat.</p>
    </section>
  </div>
</div>
<div id="swapBanner" class="swapbanner" hidden role="alert">
  <p id="swapBannerText"></p>
  <div class="row">
    <button class="btn btn--cta btn--sm" id="swapBannerAccept" type="button">Terima tukar</button>
    <button class="btn btn--outline btn--sm" id="swapBannerReject" type="button">Tolak</button>
  </div>
</div>
<button id="chatFab" class="chatfab" type="button" hidden aria-label="Buka chat room"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><span class="chatfab__badge" id="chatBadge" hidden>0</span></button>
<aside id="chatPanel" class="chatpanel" hidden aria-label="Chat room">
  <header class="chatpanel__head"><div><b>Chat room</b><small id="chatMeta">1 online</small></div><button id="chatClose" type="button" aria-label="Tutup chat">✕</button></header>
  <ol class="chatlist" id="chatList" aria-live="polite"></ol>
  <form class="chatform" id="chatForm" autocomplete="off"><input id="chatInput" maxlength="200" placeholder="Tulis pesan untuk temanmu…" aria-label="Tulis pesan"><button class="btn btn--cta btn--sm" type="submit">Kirim</button></form>
</aside>

<div id="qrModal" class="sheet" role="dialog" aria-modal="true" aria-label="Kirim ke HP">
  <div class="card qr">
    <h2>Kirim ke HP</h2>
    <p class="muted">Pindai QR dengan kamera HP untuk menyimpan foto dan live photo. File dikirim langsung antar perangkat.</p>
    <canvas id="qrCanvas" width="280" height="280" aria-label="Kode QR"></canvas>
    <p class="qrstat" id="qrStat">Menyiapkan…</p>
    <div class="row"><input type="text" id="qrLink" readonly aria-label="Link"><button class="sm" id="qrCopy">Salin link</button></div>
    <p class="tiny muted">Jangan tutup halaman ini sebelum unduhan di HP selesai. Foto tidak diunggah ke server. Layanan PeerJS hanya mempertemukan dua perangkat.</p>
    <button class="sm" id="qrClose">Tutup</button>
  </div>
</div>

        <!-- SCRIPT: layout.js (header/login/tema) -> tutorial.js (pengunjung baru) -> vendor (QR & transfer HP) -> albumdb.js (penyimpanan album) -> photobooth.js (SEMUA logika photobooth) -->
        
<script src="../assets/js/layout.js"></script>
        <script src="../assets/js/template-images.js"></script>
        <script src="../assets/js/frames-data.js"></script>
        <script src="../assets/js/tutorial.js"></script>
        <script src="../assets/js/vendor/qrcode.js"></script>
        <script src="../assets/js/config.js"></script>
        <script src="../assets/js/vendor/peerjs.min.js"></script>
        <script src="../assets/js/room-proto.js"></script>
        <script src="../assets/js/albumdb.js"></script>
        <script src="../assets/js/photobooth.js"></script>
        <script src="../assets/js/room-host.js"></script>
    </body>
</html>
