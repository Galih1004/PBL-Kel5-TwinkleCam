<?php
/* Rev21 — Pembayaran membership lewat Midtrans, HANYA QRIS (kode QR dibuat otomatis sesuai harga paket).
   Dipakai oleh api/bayar.php (buat tagihan + cek status) dan api/midtrans-notif.php (webhook dari Midtrans).

   Environment variable (atur di Coolify / .env, JANGAN di-commit):
     MIDTRANS_SERVER_KEY    Server Key dari dashboard Midtrans (Sandbox: diawali "SB-Mid-server-")
     MIDTRANS_IS_PRODUCTION "1" = pakai Midtrans production; selain itu = Sandbox (uji coba, tanpa uang asli)
     MIDTRANS_BASE_URL      (opsional, khusus pengujian) mengganti alamat API Midtrans */

const PAY_EXPIRE_MENIT = 15;   /* masa berlaku kode QR */
const PAY_MASA_AKTIF_HARI = 30;

function midtransServerKey(): string {
    return trim((string) getenv('MIDTRANS_SERVER_KEY'));
}

function midtransBaseUrl(): string {
    $override = trim((string) getenv('MIDTRANS_BASE_URL'));
    if ($override !== '') return rtrim($override, '/');
    return getenv('MIDTRANS_IS_PRODUCTION') === '1' ? 'https://api.midtrans.com' : 'https://api.sandbox.midtrans.com';
}

/* Panggil API Midtrans. Mengembalikan array hasil JSON, atau melempar RuntimeException bila gagal. */
function midtransRequest(string $method, string $path, ?array $body = null): array {
    $key = midtransServerKey();
    if ($key === '') throw new RuntimeException('MIDTRANS_SERVER_KEY belum diisi di server');
    $ch = curl_init(midtransBaseUrl() . $path);
    $opts = [
        CURLOPT_CUSTOMREQUEST  => $method,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 20,
        CURLOPT_CONNECTTIMEOUT => 8,
        CURLOPT_HTTPHEADER     => [
            'Accept: application/json',
            'Content-Type: application/json',
            'Authorization: Basic ' . base64_encode($key . ':'),
        ],
    ];
    if ($body !== null) $opts[CURLOPT_POSTFIELDS] = json_encode($body);
    curl_setopt_array($ch, $opts);
    $raw = curl_exec($ch);
    $err = curl_error($ch);
    curl_close($ch);
    if ($raw === false) throw new RuntimeException('Tidak dapat menghubungi Midtrans: ' . $err);
    $res = json_decode($raw, true);
    if (!is_array($res)) throw new RuntimeException('Balasan Midtrans tidak valid');
    return $res;
}

/* Tanda tangan notifikasi Midtrans: SHA512(order_id + status_code + gross_amount + ServerKey) */
function midtransSignatureValid(array $n): bool {
    $sig = (string) ($n['signature_key'] ?? '');
    if ($sig === '' || midtransServerKey() === '') return false;
    $calc = hash('sha512', ($n['order_id'] ?? '') . ($n['status_code'] ?? '') . ($n['gross_amount'] ?? '') . midtransServerKey());
    return hash_equals($calc, $sig);
}

/* Buat tagihan QRIS baru (atau pakai ulang yang masih berlaku untuk paket yang sama). Mengembalikan baris pembayaran. */
function buatTagihanQris(PDO $pdo, array $me, string $kodePaket): array {
    $uid = (int) $me['id_pengguna'];

    /* Harga SELALU dari database, tidak pernah dari browser. */
    $q = $pdo->prepare("SELECT kode, nama, harga_bulanan FROM paket_membership WHERE kode = :k AND harga_bulanan > 0");
    $q->execute(['k' => $kodePaket]);
    $paket = $q->fetch();
    if (!$paket) throw new InvalidArgumentException('Paket tidak bisa dibeli');
    $harga = (int) $paket['harga_bulanan'];

    /* Tagihan yang masih berlaku untuk paket yang sama dipakai ulang (hindari tagihan dobel). */
    $q = $pdo->prepare("SELECT * FROM pembayaran WHERE id_pengguna = :u AND kode_paket = :k AND status = 'pending'
                        AND kedaluwarsa > NOW() AND qr_string IS NOT NULL ORDER BY id_pembayaran DESC LIMIT 1");
    $q->execute(['u' => $uid, 'k' => $kodePaket]);
    if ($row = $q->fetch()) return $row;

    /* Tagihan pending lain milik pengguna (paket berbeda) ditandai batal. */
    $pdo->prepare("UPDATE pembayaran SET status = 'batal' WHERE id_pengguna = :u AND status = 'pending'")->execute(['u' => $uid]);

    $orderId = 'TC-' . $uid . '-' . strtoupper($kodePaket[0]) . '-' . time() . '-' . bin2hex(random_bytes(3));
    $res = midtransRequest('POST', '/v2/charge', [
        'payment_type'        => 'qris',
        'transaction_details' => ['order_id' => $orderId, 'gross_amount' => $harga],
        'qris'                => ['acquirer' => 'gopay'],
        'item_details'        => [['id' => $paket['kode'], 'price' => $harga, 'quantity' => 1, 'name' => 'Twinkle Cam ' . $paket['nama'] . ' 30 hari']],
        'customer_details'    => ['first_name' => mb_substr((string) $me['nama'], 0, 40), 'email' => $me['email']],
        'custom_expiry'       => ['expiry_duration' => PAY_EXPIRE_MENIT, 'unit' => 'minute'],
    ]);
    $code = (string) ($res['status_code'] ?? '');
    if ($code !== '201' || empty($res['qr_string'])) {
        throw new RuntimeException('Midtrans menolak tagihan: ' . ($res['status_message'] ?? 'tidak diketahui'));
    }
    $url = '';
    foreach (($res['actions'] ?? []) as $a) {
        if (($a['name'] ?? '') === 'generate-qr-code') { $url = (string) $a['url']; break; }
    }
    $ins = $pdo->prepare("INSERT INTO pembayaran (id_pengguna, kode_paket, order_id, jumlah, qr_string, qr_url, transaction_id, kedaluwarsa)
                          VALUES (:u, :k, :o, :j, :qs, :qu, :t, NOW() + (:m || ' minutes')::interval) RETURNING *");
    $ins->execute(['u' => $uid, 'k' => $kodePaket, 'o' => $orderId, 'j' => $harga, 'qs' => $res['qr_string'], 'qu' => $url,
                   't' => $res['transaction_id'] ?? null, 'm' => (string) PAY_EXPIRE_MENIT]);
    return $ins->fetch();
}

/* Terapkan status dari Midtrans ke baris pembayaran. Aman dipanggil berulang (idempoten):
   paket hanya diaktifkan SEKALI, saat status pending -> paid. */
function terapkanStatusPembayaran(PDO $pdo, string $orderId, string $trxStatus, ?string $fraud = null): ?array {
    $pdo->beginTransaction();
    try {
        $q = $pdo->prepare('SELECT * FROM pembayaran WHERE order_id = :o FOR UPDATE');
        $q->execute(['o' => $orderId]);
        $p = $q->fetch();
        if (!$p) { $pdo->rollBack(); return null; }

        if ($p['status'] === 'pending') {
            if ($trxStatus === 'settlement' || ($trxStatus === 'capture' && $fraud !== 'challenge')) {
                $pdo->prepare("UPDATE pembayaran SET status = 'paid', dibayar = NOW() WHERE id_pembayaran = :i")->execute(['i' => $p['id_pembayaran']]);
                aktifkanPaket($pdo, (int) $p['id_pengguna'], $p['kode_paket']);
            } elseif ($trxStatus === 'expire') {
                $pdo->prepare("UPDATE pembayaran SET status = 'expired' WHERE id_pembayaran = :i")->execute(['i' => $p['id_pembayaran']]);
            } elseif ($trxStatus === 'cancel' || $trxStatus === 'deny' || $trxStatus === 'failure') {
                $pdo->prepare("UPDATE pembayaran SET status = 'gagal' WHERE id_pembayaran = :i")->execute(['i' => $p['id_pembayaran']]);
            }
        }
        $q->execute(['o' => $orderId]);
        $out = $q->fetch();
        $pdo->commit();
        return $out;
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        throw $e;
    }
}

/* Aktifkan paket berbayar 30 hari. Langganan aktif lama ditutup dulu (satu pengguna = satu langganan aktif).
   Bila paket yang dibeli sama dengan paket yang sedang aktif, masa aktif diperpanjang 30 hari dari tanggal berakhirnya. */
function aktifkanPaket(PDO $pdo, int $uid, string $kode): void {
    $cur = $pdo->prepare("SELECT kode_paket, berakhir FROM langganan WHERE id_pengguna = :u AND status = 'aktif' AND (berakhir IS NULL OR berakhir > NOW())");
    $cur->execute(['u' => $uid]);
    $c = $cur->fetch();
    $mulaiDari = ($c && $c['kode_paket'] === $kode && $c['berakhir']) ? $c['berakhir'] : null; /* null = mulai dari sekarang */

    $pdo->prepare("UPDATE langganan SET status = CASE WHEN berakhir IS NOT NULL AND berakhir <= NOW() THEN 'berakhir' ELSE 'batal' END,
                          berakhir = LEAST(COALESCE(berakhir, NOW()), NOW())
                   WHERE id_pengguna = :u AND status = 'aktif'")->execute(['u' => $uid]);
    $pdo->prepare("INSERT INTO langganan (id_pengguna, kode_paket, berakhir)
                   VALUES (:u, :k, COALESCE(CAST(:m AS timestamp), NOW()) + INTERVAL '" . PAY_MASA_AKTIF_HARI . " days')")
        ->execute(['u' => $uid, 'k' => $kode, 'm' => $mulaiDari]);
}

/* Sisa detik sebelum kode QR kedaluwarsa, dihitung oleh database (menghindari beda zona waktu PHP/browser). */
function sisaDetik(PDO $pdo, string $orderId): int {
    $q = $pdo->prepare('SELECT GREATEST(0, COALESCE(EXTRACT(EPOCH FROM (kedaluwarsa - NOW())), 0))::int FROM pembayaran WHERE order_id = :o');
    $q->execute(['o' => $orderId]);
    return (int) $q->fetchColumn();
}

/* Bentuk data aman untuk browser (tanpa data internal Midtrans). */
function pembayaranPublik(PDO $pdo, array $p): array {
    return [
        'order_id'    => $p['order_id'],
        'paket'       => $p['kode_paket'],
        'jumlah'      => (int) $p['jumlah'],
        'status'      => $p['status'],
        'qr_string'   => $p['status'] === 'pending' ? $p['qr_string'] : null,
        'sisa_detik'  => $p['status'] === 'pending' ? sisaDetik($pdo, $p['order_id']) : 0,
    ];
}