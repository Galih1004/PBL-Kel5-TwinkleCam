<!doctype html>
<html lang="id">
    <head>
        <meta charset="UTF-8" />
        <!-- viewport-fit=cover: layar penuh di HP berponi. Halaman ini KHUSUS HP (dibuka dari QR "Undang teman"). -->
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="robots" content="noindex" />
        <meta name="theme-color" content="#0e0a1a" />
        <title>Gabung foto bareng | Twinkle Cam</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Pacifico&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="../assets/css/style.css" />
        <link rel="stylesheet" href="../assets/css/gabung.css" />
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
    <body class="g">
        <!-- ============================================================
             ANTARMUKA TEMAN (khusus HP). Hanya satu <section class="g-screen"> tampil pada satu waktu; gabung.js yang mengganti.
             Alur: Intro (nama + izin kamera) -> Room (lobby / jepret bergantian) -> Hias bersama -> Selesai.
             Teman TIDAK melihat hasil akhir: hasil hanya bisa dilihat dan diunduh oleh pengundang.
             ============================================================ -->

        <!-- GERBANG: dibuka di komputer -->
        <section id="gGate" class="g-screen g-center" hidden>
            <h1>Buka di HP kamu 📱</h1>
            <p>Halaman ini dibuat khusus untuk HP, karena kamu butuh kamera depan dan memindai QR dari pengundang. Pindai QR ini dari HP:</p>
            <canvas id="gGateQr" width="220" height="220" aria-label="Kode QR halaman ini"></canvas>
            <button class="btn btn--outline" id="gGateGo" type="button">Tetap lanjutkan di perangkat ini</button>
        </section>

        <!-- 1. INTRO: nama + izin kamera -->
        <section id="gIntro" class="g-screen g-center" hidden>
            <div class="g-logo"><img src="../assets/images/logo.jpg" alt="" width="44" height="44" /><span>Twinkle Cam</span></div>
            <h1>Kamu diundang foto bareng! 🎉</h1>
            <p id="gIntroSub" class="g-sub">Masukkan namamu dan izinkan kamera. Kamu akan difoto bergantian dengan teman-temanmu.</p>
            <form id="gForm" class="g-form" autocomplete="off">
                <label for="gName">Nama panggilan</label>
                <input id="gName" maxlength="20" required placeholder="mis. Dina" autocomplete="nickname" enterkeyhint="go" />
                <button class="btn btn--cta btn--block" id="gJoin" type="submit">Gabung &amp; aktifkan kamera</button>
            </form>
            <p class="g-err" id="gErr" role="alert" hidden></p>
            <div class="g-orient-warn" id="gIntroOrientWarn" role="alert" hidden>
                <span class="g-orient-warn__ico" aria-hidden="true">📱↻</span>
                <div>
                    <strong>Posisi HP masih vertikal!</strong>
                    <span>Putar HP ke posisi <b>landscape (miring)</b> sebelum mulai foto bareng.</span>
                </div>
            </div>
            <ol class="g-how">
                <li>Putar HP ke posisi <b>landscape (miring)</b> dan izinkan kamera depan saat diminta.</li>
                <li>Tunggu giliranmu: foto ke-<b>1</b> milik pengundang, foto berikutnya milik tiap teman (1 akun 1 grid).</li>
                <li>Setelah semua foto masuk, tempel stiker bareng-bareng.</li>
            </ol>
        </section>

        <!-- 2. STATUS: menghubungkan / error / room selesai -->
        <section id="gState" class="g-screen g-center" hidden>
            <div class="g-spin" id="gSpin" aria-hidden="true"></div>
            <h1 id="gStateTitle">Menghubungkan…</h1>
            <p id="gStateText" class="g-sub"></p>
            <button class="btn btn--cta" id="gRetry" type="button" hidden>Coba lagi</button>
        </section>

        <!-- 3. ROOM: lobby dan jepret bergantian -->
        <section id="gRoom" class="g-screen" hidden>
            <header class="g-top">
                <div class="g-logo"><img src="../assets/images/logo.jpg" alt="" width="28" height="28" /><span>Twinkle Cam</span></div>
                <div class="g-chip" id="gStatus">Terhubung</div>
            </header>
            <div class="g-orient-warn" id="gOrientWarn" role="alert" hidden>
                <span class="g-orient-warn__ico" aria-hidden="true">📱↻</span>
                <div>
                    <strong>Posisi kamera harus landscape!</strong>
                    <span>Putar HP kamu ke posisi horizontal (miring) agar foto tidak terpotong.</span>
                </div>
            </div>
            <div class="g-cam" id="gCam">
                <video id="gVideo" autoplay playsinline muted></video>
                <div class="g-guide" id="gGuide" aria-hidden="true"></div>
                <div class="g-orient-mask" id="gOrientMask" hidden>
                    <span class="g-orient-mask__ico" aria-hidden="true">📱↻</span>
                    <strong>Putar HP ke Landscape</strong>
                    <span>Posisi vertikal terdeteksi. Miringkan HP ke posisi landscape untuk mengambil foto.</span>
                </div>
                <div class="g-count" id="gCount" aria-live="assertive"><b id="gCountN"></b></div>
                <div class="g-flash" id="gFlash"></div>
                <button class="g-flip" id="gFlip" type="button" aria-label="Balik kamera">🔄</button>
            </div>
            <div class="g-turn" id="gTurn" aria-live="polite">Menunggu pengundang memulai…</div>
            <ol class="g-seq" id="gSeq" aria-label="Urutan foto"></ol>
            <div class="g-swapbar">
                <button class="btn btn--outline btn--sm" id="gSwapBtn" type="button">⇄ Minta tukar posisi</button>
    <span class="g-swaphint" id="gSwapHint" hidden>Ketuk kotak nomor posisi tujuan di atas</span>
</div>
            <ul class="g-roster" id="gRoster"></ul>
        </section>

        <!-- 4. HIAS BERSAMA: pratinjau dari pengundang + stiker/filter/teks -->
        <section id="gEdit" class="g-screen" hidden>
            <header class="g-top">
                <div class="g-logo"><img src="../assets/images/logo.jpg" alt="" width="28" height="28" /><span>Hias bareng</span></div>
                <div class="g-chip">Pratinjau langsung</div>
            </header>
            <div class="g-prev" id="gPrevBox">
                <img id="gPrev" alt="Pratinjau hasil dari pengundang" hidden />
                <p id="gPrevWait" class="g-sub">Memuat pratinjau dari pengundang…</p>
                <div class="g-ghost" id="gGhost" aria-hidden="true"></div>
            </div>
            <nav class="g-tabs" id="gTabs" aria-label="Alat hias">
                <button type="button" data-tab="stk" aria-pressed="true">Stiker</button>
                <button type="button" data-tab="fi" aria-pressed="false">Filter</button>
                <button type="button" data-tab="cap" aria-pressed="false">Teks</button>
            </nav>
            <div class="g-tool" id="gTool"></div>
            <div class="g-actions">
                <button class="btn btn--outline btn--sm" id="gUndo" type="button">↩ Batalkan stikerku</button>
                <span class="g-quota" id="gQuota"></span>
            </div>
        </section>

        <!-- 5. SELESAI: teman berhenti di sini -->
        <section id="gDone" class="g-screen g-center" hidden>
            <div class="g-big" aria-hidden="true">🎉</div>
            <h1 id="gDoneTitle">Selesai!</h1>
            <p class="g-sub">Terima kasih sudah ikut foto bareng. Hasil akhir disimpan dan dibagikan oleh pengundang.</p>
            <a class="btn btn--cta" href="../index.php">Kenalan dengan Twinkle Cam</a>
        </section>

        <!-- CHAT (lembar bawah) -->
        <button id="gChatFab" class="g-fab" type="button" hidden aria-label="Buka chat"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><span class="g-badge" id="gBadge" hidden>0</span></button>
        <aside id="gChat" class="g-chat" hidden aria-label="Chat room">
            <header><div><b>Chat room</b><small id="gChatMeta"></small></div><button id="gChatClose" type="button" aria-label="Tutup chat">✕</button></header>
            <ol id="gChatList" aria-live="polite"></ol>
            <form id="gChatForm" autocomplete="off"><input id="gChatInput" maxlength="200" placeholder="Tulis pesan…" aria-label="Tulis pesan" enterkeyhint="send" /><button class="btn btn--cta btn--sm" type="submit">Kirim</button></form>
        </aside>

        <div id="gToast" class="g-toast" role="status" hidden></div>

        <script src="../assets/js/config.js"></script>
        <script src="../assets/js/vendor/qrcode.js"></script>
        <script src="../assets/js/vendor/peerjs.min.js"></script>
        <script src="../assets/js/room-proto.js"></script>
        <script src="../assets/js/gabung.js"></script>
    </body>
</html>
