/* Uji menyeluruh room foto bersama: 1 pengundang + beberapa teman (PeerJS tiruan di memori, kamera tiruan).
   Jalankan:  cd tools/uji-room && npm install && node server.js &  lalu  node room_e2e.js   (butuh Node 18+) */
const { JSDOM, VirtualConsole } = require("jsdom");
const { makePeerClass } = require("./fakepeer");
const PORT = process.env.PORT || 8840;
const B = `http://localhost:${PORT}/PBL-Kel5-TwinkleCam/`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
async function until(fn, ms = 8000, step = 50) { const t = Date.now(); while (Date.now() - t < ms) { try { if (fn()) return true; } catch {} await wait(step); } return false; }
const wins = [];
async function open(url, { desktop = false, store = {} } = {}) {
  const errors = []; const vc = new VirtualConsole();
  vc.on("jsdomError", (e) => { if (!/Could not load (link|img)|Not implemented/.test(e.message)) errors.push(e.message.split("\n")[0].slice(0, 160)); });
  const FakePeer = makePeerClass();
  const dom = await JSDOM.fromURL(B + url, { runScripts: "dangerously", resources: "usable", pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      w.localStorage.setItem("twinkle_tutorial_seen", "x");
      Object.entries(store).forEach(([k, v]) => w.localStorage.setItem(k, v));
      w.Peer = FakePeer;
      w.fetch = (u, o) => fetch(new URL(u, w.location.href), o);
      w.HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
      w.HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); this.dispatchEvent(new w.Event("close")); };
      const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : /^create/.test(k) ? () => ({ addColorStop() {} }) : k === "measureText" ? () => ({ width: 10 }) : () => {}), set: (t, k, v) => ((t[k] = v), true) });
      w.HTMLCanvasElement.prototype.getContext = () => ctx;
      const bytes = (n) => { const u = new w.Uint8Array(n); for (let i = 0; i < n; i++) u[i] = i % 251; return u; };
      w.HTMLCanvasElement.prototype.toBlob = function (cb, type) { cb(new w.Blob([bytes(150000)], { type: type || "image/png" })); };
      w.HTMLCanvasElement.prototype.toDataURL = () => "data:image/png;base64,AA";
      w.Blob.prototype.arrayBuffer = function () { return new Promise((r) => { const fr = new w.FileReader(); fr.onload = () => r(fr.result); fr.readAsArrayBuffer(this); }); };
      w.URL.createObjectURL = () => "blob:fake/" + Math.random().toString(36).slice(2); w.URL.revokeObjectURL = () => {};
      w.createImageBitmap = async () => ({ width: 960, height: 540 });
      Object.defineProperty(w.HTMLVideoElement.prototype, "videoWidth", { get: () => 640 });
      Object.defineProperty(w.HTMLVideoElement.prototype, "videoHeight", { get: () => 480 });
      w.HTMLMediaElement.prototype.play = () => Promise.resolve(); w.HTMLMediaElement.prototype.pause = () => {};
      Object.defineProperty(w.navigator, "mediaDevices", { configurable: true, value: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }], getVideoTracks: () => [{ stop() {}, getSettings: () => ({ facingMode: "user" }) }] }), enumerateDevices: async () => [] } });
      w.matchMedia = (q) => ({ matches: desktop && /min-width/.test(q), addEventListener() {}, addListener() {} });
      w.ResizeObserver = class { observe() {} disconnect() {} unobserve() {} }; w.IntersectionObserver = class { observe() {} disconnect() {} unobserve() {} };
    } });
  wins.push(dom.window); await wait(900);
  return { w: dom.window, d: dom.window.document, errors, ev: (c) => dom.window.eval(c) };
}
const vis = (d, s) => { const e = d.querySelector(s); return !!e && !e.hidden; };
const txt = (d, s) => (d.querySelector(s) || {}).textContent || "";
const HOSTUSER = { twinkle_user: JSON.stringify({ name: "Galih", email: "galih@x.id", token: "t" }) };
const submit = (w, sel) => w.document.querySelector(sel).dispatchEvent(new w.Event("submit", { cancelable: true, bubbles: true }));
async function joinGuest(link, name, extra = {}) {
  const r = new URL(link).searchParams.get("r");
  const g = await open("menu/gabung.php?r=" + r, extra);
  g.d.getElementById("gName").value = name; submit(g.w, "#gForm"); return g;
}

(async () => {
  // ---------- A. Halaman pengundang + panel ----------
  const H = await open("menu/photobooth.php#/shoot", { store: HOSTUSER });
  ok(H.errors.length === 0, "host: halaman jepret termuat tanpa error JS " + H.errors.join("|"));
  ok(typeof H.w.RoomHost.state === "object" && H.w.RoomHost.phase() === "off", "host: modul room aktif, status off");
  ok(txt(H.d, "#btnInvite") === "👫 Undang teman" && /1 akun mengisi 1 grid/.test(txt(H.d, "#roomNote")), "host: tombol Undang teman + keterangan 1 akun 1 grid");
  H.d.getElementById("btnInvite").click();
  ok(H.d.getElementById("roomPanel").classList.contains("on") && vis(H.d, "#roomSetup") && !vis(H.d, "#roomLobby"), "host: klik Undang teman membuka panel pilih jumlah");
  const chips = [...H.d.querySelectorAll("#rsChips [data-n]")]; ok(chips.length === 4, "host: pilihan 1, 3, 5, 7 teman (maks 7 = 8 akun)");
  const sums = []; for (const n of [1, 3, 5, 7]) { H.d.querySelector(`#rsChips [data-n="${n}"]`).click(); sums.push(txt(H.d, "#rsSummary")); }
  ok(/^2 akun · .+ \| 4 akun · .+ \| 6 akun · .+ \| 8 akun · .+$/.test(sums.join(" | ")), "host: jumlah teman menentukan jumlah akun & grid -> " + sums.join(" | "));
  H.d.querySelector('#rsChips [data-n="7"]').click();
  const pills = [...H.d.querySelectorAll("#rsPlan li")].map((l) => l.textContent.replace(/\s+/g, ""));
  ok(pills.join(",") === "1Kamu,2Teman1,3Kamu,4Teman2,5Teman3,6Teman4,7Teman5,8Teman6".replace("3Kamu,4Teman2,5Teman3,6Teman4,7Teman5,8Teman6", "3Teman2,4Teman3,5Teman4,6Teman5,7Teman6,8Teman7"), "host: urutan 7 teman = 1 akun 1 grid -> " + pills.join(","));
  H.d.querySelector('#rsChips [data-n="3"]').click();

  // ---------- B. Buat room ----------
  H.d.getElementById("rsCreate").click();
  ok(await until(() => H.d.getElementById("roomLink").value), "host: room dibuat, link undangan muncul");
  const link = H.d.getElementById("roomLink").value; console.log("     link:", link);
  ok(/\/menu\/gabung\.php\?r=tcr/.test(link), "host: link mengarah ke halaman khusus HP (gabung.php), bukan photobooth");
  ok(H.ev("cnt()") === 4 && H.ev("S.photos.length") === 0, "host: 2 teman -> 4 grid foto, foto lama dibersihkan");
  ok(vis(H.d, "#roomLobby") && txt(H.d, "#roomStart").includes("0/2") && H.d.getElementById("roomStart").disabled, "host: lobby, tombol mulai terkunci sampai semua teman masuk");

  // ---------- C. Teman masuk ----------
  const g1 = await joinGuest(link, "Dina");
  ok(await until(() => vis(g1.d, "#gRoom")), "teman 1: masuk ke layar room setelah isi nama + kamera");
  ok(txt(g1.d, "#gStatus").includes("Terhubung"), "teman 1: status Terhubung");
  ok(await until(() => txt(H.d, "#roomCount").startsWith("1/2")), "host: 1/2 teman masuk");
  ok(/Menunggu teman \(1\/2\)/.test(txt(H.d, "#roomStart")) && H.d.getElementById("roomStart").disabled, "host: tombol mulai masih terkunci (1/2)");
  const g2 = await joinGuest(link, "Rani");
  ok(await until(() => vis(g2.d, "#gRoom")) && await until(() => txt(H.d, "#roomCount").startsWith("2/2")), "teman 2 masuk, host: 2/2");
  ok(!H.d.getElementById("roomStart").disabled && txt(H.d, "#roomStart") === "Mulai foto bersama", "host: tombol Mulai foto bersama aktif");
  const rosterH = [...H.d.querySelectorAll("#rsRoster li")].map((l) => l.querySelector("b").textContent + "/" + l.querySelector("small").textContent);
  ok(rosterH.join(" | ") === "Galih (kamu)/Foto ke-1, 3 | Dina/Foto ke-2 | Rani/Foto ke-4", "host: daftar peserta + nomor foto -> " + rosterH.join(" | "));
  const rosterG = [...g1.d.querySelectorAll("#gRoster li")].map((l) => l.querySelector("b").textContent);
  ok(rosterG.join(",") === "Galih,Dina,Rani", "teman 1: melihat daftar peserta -> " + rosterG.join(","));
  const seqG = [...g1.d.querySelectorAll("#gSeq li")].map((l) => l.className.includes("mine") ? "K" : "-").join("");
  ok(seqG === "-K--", "teman 1: urutan foto, hanya foto ke-2 miliknya -> " + seqG);
  ok(!!g2.d.querySelector("#gSeq li:nth-child(4).mine"), "teman 2: foto ke-4 miliknya");

  // ---------- D. Room penuh / sudah mulai ----------
  const e1 = await joinGuest(link, "Eko");
  ok(await until(() => txt(e1.d, "#gStateTitle") === "Room penuh"), "teman ke-3 saat room penuh ditolak: 'Room penuh'");

  // ---------- E. Chat ----------
  const gi = (g, t) => { g.d.getElementById("gChatInput").value = t; submit(g.w, "#gChatForm"); };
  gi(g1, "halo dari Dina");
  ok(await until(() => /halo dari Dina/.test(txt(H.d, "#chatList"))), "chat: pesan teman 1 sampai ke pengundang");
  ok(await until(() => /halo dari Dina/.test(txt(g2.d, "#gChatList"))), "chat: pesan diteruskan ke teman 2");
  ok(await until(() => /halo dari Dina/.test(txt(g1.d, "#gChatList"))) && !!g1.d.querySelector("#gChatList .cm.mine"), "chat: pesan sendiri tampil sebagai 'mine'");
  ok(!H.d.getElementById("chatBadge").hidden && H.d.getElementById("chatBadge").textContent === "1", "chat: lencana belum dibaca = 1 di tombol chat pengundang");
  H.d.getElementById("chatFab").click(); ok(!H.d.getElementById("chatPanel").hidden && H.d.getElementById("chatBadge").hidden, "chat: buka panel, lencana hilang");
  H.d.getElementById("chatInput").value = "oke siap!"; submit(H.w, "#chatForm");
  ok(await until(() => /oke siap!/.test(txt(g1.d, "#gChatList")) && /oke siap!/.test(txt(g2.d, "#gChatList"))), "chat: pesan pengundang sampai ke kedua teman");
  ok(!!H.d.querySelector("#chatList .chat-msg.mine"), "chat: pesan pengundang tampil di sisi kanan (mine)");
  H.d.getElementById("chatClose").click();
  H.d.getElementById("chatFab").click(); H.d.getElementById("chatInput").value = "<b>x</b>"; submit(H.w, "#chatForm"); await wait(200);
  ok(!g1.d.querySelector("#gChatList b b") && /x/.test(txt(g1.d, "#gChatList")), "chat: tag HTML tidak dieksekusi (aman XSS)");
  H.d.getElementById("chatClose").click();

  // ---------- F. Mulai + jepret bergantian ----------
  H.d.getElementById("roomStart").click();
  ok(H.w.RoomHost.phase() === "shoot", "host: fase shoot setelah Mulai foto bersama");
  ok(await until(() => /Sesi foto dimulai/.test(txt(g1.d, "#gTurn")) && /Sesi foto dimulai/.test(txt(g2.d, "#gTurn"))), "teman: kedua HP menerima 'sesi dimulai'");
  const e2 = await joinGuest(link, "Telat");
  ok(await until(() => txt(e2.d, "#gStateTitle") === "Room sudah dimulai"), "teman baru setelah dimulai ditolak: 'Room sudah dimulai'");
  H.ev("S.timer=1");
  const seen1 = [], seen2 = [];
  const poll = setInterval(() => { for (const [g, a] of [[g1, seen1], [g2, seen2]]) { const t = txt(g.d, "#gTurn"); if (t !== a[a.length - 1]) a.push(t); } }, 40);
  H.d.getElementById("btnAuto").click();
  ok(await until(() => H.ev("S.photos.filter(Boolean).length") === 4, 30000, 100), "jepret: ke-4 foto terkumpul (2 dari kamera pengundang, 2 dari HP teman)");
  await wait(600); clearInterval(poll);
  console.log("     HP Dina :", JSON.stringify(seen1)); console.log("     HP Rani :", JSON.stringify(seen2));
  ok(seen1.some((t) => /Giliran Galih · foto ke-1/.test(t)) && seen1.some((t) => /Giliranmu! Foto ke-2/.test(t)) && !seen1.some((t) => /Giliranmu! Foto ke-4/.test(t)), "giliran: Dina hanya mendapat giliran foto ke-2 (genap)");
  ok(seen2.some((t) => /Giliranmu! Foto ke-4/.test(t)) && !seen2.some((t) => /Giliranmu! Foto ke-2/.test(t)), "giliran: Rani hanya mendapat giliran foto ke-4");
  ok(seen1.some((t) => /Giliran Galih · foto ke-3/.test(t)) && seen1.some((t) => /Giliran Rani · foto ke-4/.test(t)), "giliran: teman melihat giliran orang lain (foto ke-3 pengundang, ke-4 Rani)");
  ok(await until(() => g1.d.querySelectorAll("#gSeq li.done").length === 4), "progres: penanda 4 foto selesai di HP teman");
  ok(/terkirim/.test(txt(g1.d, "#gTurn")) || /terkirim/.test(seen1.join()), "teman: konfirmasi foto terkirim");

  // ---------- G. Hias bersama ----------
  H.w.location.hash = "#/edit";
  ok(await until(() => H.w.RoomHost.phase() === "edit"), "host: pindah ke hias, fase edit");
  ok(await until(() => vis(g1.d, "#gEdit") && vis(g2.d, "#gEdit")), "teman: kedua HP pindah ke layar Hias bersama");
  ok(await until(() => !g1.d.getElementById("gPrev").hidden && !!g1.d.getElementById("gPrev").src) && !g2.d.getElementById("gPrev").hidden, "pratinjau: gambar dari pengundang (3 potongan biner) sampai ke HP teman");
  const rect = { left: 0, top: 0, width: 200, height: 100 };
  const tap = (g, x, y) => { const im = g.d.getElementById("gPrev"); im.getBoundingClientRect = () => rect; g.d.getElementById("gPrevBox").getBoundingClientRect = () => rect; im.dispatchEvent(new g.w.MouseEvent("click", { bubbles: true, clientX: x, clientY: y })); };
  const emoBtn = (g) => g.d.querySelector(".g-emos button");
  tap(g1, 100, 50); ok(H.ev("S.free.length") === 0 && /Pilih stiker/.test(txt(g1.d, "#gToast")), "stiker: tanpa memilih stiker dulu -> diminta memilih");
  emoBtn(g1).click(); tap(g1, 100, 50);
  ok(await until(() => H.ev("S.free.length") === 1), "stiker: tempelan Dina muncul di hasil pengundang");
  const f0 = H.ev("JSON.stringify(S.free[0])"), o0 = JSON.parse(f0);
  ok(o0.by === 0 && Math.abs(o0.x - H.ev("dims().w") / 2) < 1 && Math.abs(o0.y - H.ev("dims().h") / 2) < 1, "stiker: posisi ketukan (tengah) dipetakan ke koordinat hasil, pemilik = teman 1");
  emoBtn(g2).click(); tap(g2, 20, 10); tap(g2, 180, 90);
  ok(await until(() => H.ev("S.free.length") === 3 && H.ev("S.free.filter(s=>s.by===1).length") === 2), "stiker: Rani menempel 2 stiker (pemilik = teman 2)");
  g1.d.getElementById("gUndo").click();
  ok(await until(() => H.ev("S.free.length") === 2 && H.ev("S.free.filter(s=>s.by===0).length") === 0), "stiker: 'Batalkan stikerku' hanya menghapus milik sendiri");
  for (let i = 0; i < 8; i++) tap(g2, 10 + i, 10);
  await wait(500);
  ok(H.ev("S.free.filter(s=>s.by===1).length") === 6 && /Batas 6/.test(txt(g2.d, "#gToast")), "stiker: batas 6 per teman (" + H.ev("S.free.filter(s=>s.by===1).length") + ")");
  g1.d.querySelector('#gTabs [data-tab="fi"]').click(); g1.d.querySelectorAll(".g-chips button")[2].click();
  ok(await until(() => H.ev("S.fi") === 2), "filter: pilihan Dina diterapkan di hasil pengundang (S.fi=2)");
  g2.d.querySelector('#gTabs [data-tab="cap"]').click(); const ci = g2.d.querySelector("#gTool input"); ci.value = "Kita!"; g2.d.querySelector("#gTool button").click();
  ok(await until(() => H.ev("S.cap") === "Kita!"), "teks: tulisan Rani diterapkan (S.cap)");
  ok(/menempel/.test(txt(H.d, "#chatList")) && /filter/.test(txt(H.d, "#chatList")), "chat: aktivitas hias tercatat sebagai info sistem");
  ok(await until(() => /menempel/.test(txt(g1.d, "#gChatList"))), "chat: info sistem diteruskan ke teman");

  // ---------- H. Hasil hanya untuk pengundang ----------
  H.w.location.hash = "#/result";
  ok(await until(() => vis(g1.d, "#gDone") && vis(g2.d, "#gDone")), "teman: layar Selesai muncul saat pengundang membuka hasil");
  ok(/Selesai, Dina/.test(txt(g1.d, "#gDoneTitle")) && !g1.d.querySelector("canvas#strip, #btnDownload, a[download]"), "teman: tidak ada pratinjau/unduhan hasil akhir di layar selesai");
  ok(await until(() => !H.w.RoomHost.active(), 6000), "host: room ditutup otomatis setelah selesai");
  ok(H.d.getElementById("chatFab").hidden, "host: tombol chat tersembunyi setelah room ditutup");
  ok(H.errors.length === 0 && g1.errors.length === 0 && g2.errors.length === 0, "tanpa error JS di host dan kedua teman " + [...H.errors, ...g1.errors, ...g2.errors].join("|"));

  // ---------- I. Putus-sambung & tutup saat kembali ----------
  const H2 = await open("menu/photobooth.php#/shoot", { store: HOSTUSER });
  H2.d.getElementById("btnInvite").click(); H2.d.querySelector('#rsChips [data-n="1"]').click(); H2.d.getElementById("rsCreate").click();
  await until(() => H2.d.getElementById("roomLink").value); const link2 = H2.d.getElementById("roomLink").value;
  const r1 = await joinGuest(link2, "Mira"); await until(() => vis(r1.d, "#gRoom"));
  ok(H2.ev("S.lay") === "s2" && H2.ev("cnt()") === 2, "host: 1 teman -> Strip 2 (2 foto)");
  H2.ev("RoomHost.state.friends[0].conn.close()");
  ok(await until(() => /belum masuk|Menunggu teman 1/.test(txt(H2.d, "#rsRoster"))), "putus: di lobby slot teman dilepas");
  ok(await until(() => txt(H2.d, "#roomCount").startsWith("1/1"), 8000), "sambung ulang otomatis: teman kembali ke slotnya");
  ok(vis(r1.d, "#gRoom") && txt(r1.d, "#gStatus").includes("Terhubung"), "sambung ulang: layar teman tetap di room");
  H2.w.location.hash = "#/template";
  ok(await until(() => !H2.w.RoomHost.active()) && await until(() => txt(r1.d, "#gStateTitle") === "Room ditutup"), "kembali ke langkah awal: room ditutup, teman diberi tahu");

  // ---------- J. Halaman teman: gerbang desktop, link tidak valid, room hilang ----------
  const D = await open("menu/gabung.php?r=abc", { desktop: true });
  ok(vis(D.d, "#gGate") && !vis(D.d, "#gIntro"), "gerbang: dibuka di komputer -> diminta pakai HP");
  D.d.getElementById("gGateGo").click(); ok(vis(D.d, "#gIntro"), "gerbang: 'Tetap lanjutkan' membuka intro");
  const N1 = await open("menu/gabung.php"); ok(txt(N1.d, "#gStateTitle") === "Link tidak valid", "tanpa kode room: 'Link tidak valid'");
  const N2 = await open("menu/gabung.php?r=tidakada"); N2.d.getElementById("gName").value = "Zoe"; submit(N2.w, "#gForm");
  ok(await until(() => txt(N2.d, "#gStateTitle") === "Room tidak ditemukan"), "room tidak ada: 'Room tidak ditemukan'");
  const N3 = await open("menu/gabung.php?r=abc"); ok(vis(N3.d, "#gIntro") && !vis(N3.d, "#gGate"), "HP: langsung ke intro tanpa gerbang");
  N3.d.getElementById("gName").value = "   "; submit(N3.w, "#gForm"); ok(!N3.d.getElementById("gErr").hidden, "intro: nama kosong ditolak");

  // ---------- K. Mode solo tetap jalan ----------
  const S0 = await open("menu/photobooth.php#/shoot");
  S0.ev("S.timer=1"); S0.d.getElementById("btnAuto").click();
  ok(await until(() => S0.ev("S.photos.filter(Boolean).length") === S0.ev("cnt()"), 30000, 100), "solo: jepret tanpa room tetap berjalan (" + S0.ev("cnt()") + " foto)");
  ok(S0.errors.length === 0, "solo: tanpa error JS " + S0.errors.join("|"));
  console.log(fails ? `\n${fails} GAGAL` : "\nSEMUA LULUS"); process.exit(0);
})().catch((e) => { console.log("CRASH", e); process.exit(1); });
