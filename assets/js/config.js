/* =========================================================
   TWINKLE CAM — KONFIGURASI (aman dipublikasikan; bukan rahasia)
   googleClientId : "OAuth 2.0 Client ID" (jenis Web application) dari Google Cloud Console.
                    Kosongkan = tombol "Lanjutkan dengan Google" tampil tapi belum aktif.
   Cara membuat Client ID: lihat PANDUAN-REVISI.md bagian "Login dengan Google".
   ========================================================= */
window.TC_CONFIG = {
    googleClientId: "1029309120454-9sk8r9kvm7iib3vmc6nn5cm7ketnq183.apps.googleusercontent.com",
};

/* [OPSIONAL] Pengaturan PeerJS untuk room foto bersama dan kirim ke HP.
   Tanpa server TURN, koneksi bisa gagal di jaringan seluler/kantor tertentu (NAT ketat). Untuk koneksi lebih andal,
   isi iceServers dengan server TURN milikmu, lalu hapus tanda komentar di bawah. Jangan taruh kredensial permanen di repo publik
   (gunakan kredensial berumur pendek dari server). Dipakai oleh menu/photobooth.php dan menu/gabung.php.
window.PEER_OPTS = {
    config: {
        iceServers: [
            { urls: "stun:stun.l.google.com:19302" },
            { urls: "turn:turn.contoh.com:3478", username: "USER", credential: "PASS" },
        ],
    },
};
*/
