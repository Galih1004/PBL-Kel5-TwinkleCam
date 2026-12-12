/* =========================================================
   TWINKLE CAM — KONFIGURASI (aman dipublikasikan; bukan rahasia)
   googleClientId : "OAuth 2.0 Client ID" (jenis Web application) dari Google Cloud Console.
                    Kosongkan = tombol "Lanjutkan dengan Google" tampil tapi belum aktif.
   Cara membuat Client ID: lihat PANDUAN-REVISI.md bagian "Login dengan Google".
   ========================================================= */
window.TC_CONFIG = {
    googleClientId: "1029309120454-9sk8r9kvm7iib3vmc6nn5cm7ketnq183.apps.googleusercontent.com",
};

/* =========================================================
   KIRIM KE HP & FOTO BERSAMA TEMAN (WebRTC lewat PeerJS)
   Koneksi komputer <-> HP langsung (P2P). Kalau keduanya di Wi-Fi yang sama biasanya langsung jalan.
   Kalau HP memakai DATA SELULER (4G/5G), operator sering memblokir sambungan langsung, dan HP gagal terhubung
   ("Tidak bisa terhubung"). Solusinya server TURN (penerus data). Isi TURN_SERVERS di bawah dengan akun TURN milikmu, contoh:
     { urls: ["turn:NAMA-SERVER:80", "turn:NAMA-SERVER:443?transport=tcp", "turns:NAMA-SERVER:443?transport=tcp"],
       username: "USERNAME", credential: "PASSWORD" }
   Layanan TURN gratis/murah: Open Relay (metered.ca), Cloudflare Realtime TURN, Twilio, atau coturn di VPS sendiri.
   Foto TETAP tidak disimpan di server; TURN hanya meneruskan data terenkripsi.
   ========================================================= */
const TURN_SERVERS = [];
window.PEER_OPTS = {
    debug: 0,
    config: {
        iceServers: [
            { urls: "stun:stun.l.google.com:19302" },
            { urls: "stun:stun1.l.google.com:19302" },
            { urls: "stun:global.stun.twilio.com:3478" },
            ...TURN_SERVERS,
        ],
        iceCandidatePoolSize: 4,
    },
};
