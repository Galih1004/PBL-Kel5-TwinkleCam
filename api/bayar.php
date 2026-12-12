<?php
/* Pembayaran membership (QRIS via Midtrans).
   POST /api/bayar.php {action:"buat", paket:"silver"}     -> buat tagihan QRIS (harga dari database)
   GET  /api/bayar.php?order_id=TC-...                      -> cek status (menanyakan langsung ke Midtrans, lalu aktifkan paket bila sudah dibayar)
   POST /api/bayar.php {action:"batal", order_id:"TC-..."}  -> batalkan tagihan yang belum dibayar
   Admin otomatis Platinum, jadi tidak bisa/perlu membeli. */
header('Content-Type: application/json');
header('Cache-Control: no-store');
require_once dirname(__DIR__) . '/config/db.php';
require_once dirname(__DIR__) . '/config/pembayaran.php';

function jsonOut(int $code, array $data): void {
    http_response_code($code);
    echo json_encode($data);
    exit;
}

$me = currentUserRow($pdo);
if (!$me) jsonOut(401, ['error' => 'Silakan login terlebih dahulu']);
$uid = (int) $me['id_pengguna'];

if (($me['role'] ?? 'user') === 'admin') {
    jsonOut(400, ['error' => 'Admin otomatis berstatus Platinum, tidak perlu membeli paket.']);
}

/* Ambil baris pembayaran milik pengguna ini saja (kepemilikan diperiksa di server). */
function milikku(PDO $pdo, int $uid, string $orderId): ?array {
    $q = $pdo->prepare('SELECT * FROM pembayaran WHERE order_id = :o AND id_pengguna = :u');
    $q->execute(['o' => $orderId, 'u' => $uid]);
    return $q->fetch() ?: null;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $orderId = (string) ($_GET['order_id'] ?? '');
    $p = milikku($pdo, $uid, $orderId);
    if (!$p) jsonOut(404, ['error' => 'Tagihan tidak ditemukan']);

    if ($p['status'] === 'pending') {
        try {
            if (sisaDetik($pdo, $orderId) <= 0) {
                $p = terapkanStatusPembayaran($pdo, $orderId, 'expire') ?? $p;
            } else {
                $st = midtransRequest('GET', '/v2/' . rawurlencode($orderId) . '/status');
                /* Jumlah dan order harus cocok dengan tagihan kita sebelum dipercaya. */
                if (($st['order_id'] ?? '') === $orderId && (int) round((float) ($st['gross_amount'] ?? 0)) === (int) $p['jumlah']) {
                    $p = terapkanStatusPembayaran($pdo, $orderId, (string) ($st['transaction_status'] ?? ''), $st['fraud_status'] ?? null) ?? $p;
                }
            }
        } catch (Throwable $e) {
            /* Midtrans sedang tidak terjangkau: kembalikan status terakhir yang tersimpan, klien akan mencoba lagi. */
        }
    }
    jsonOut(200, ['pembayaran' => pembayaranPublik($pdo, $p)]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $in = json_decode(file_get_contents('php://input'), true) ?? [];
    $action = (string) ($in['action'] ?? '');

    if ($action === 'buat') {
        $kode = strtolower(trim((string) ($in['paket'] ?? '')));
        try {
            $p = buatTagihanQris($pdo, $me, $kode);
        } catch (InvalidArgumentException $e) {
            jsonOut(400, ['error' => $e->getMessage()]);
        } catch (Throwable $e) {
            error_log('[bayar] ' . $e->getMessage());
            jsonOut(502, ['error' => 'Pembayaran belum bisa dibuat saat ini. Coba lagi sebentar.']);
        }
        jsonOut(200, ['pembayaran' => pembayaranPublik($pdo, $p)]);
    }

    if ($action === 'batal') {
        $p = milikku($pdo, $uid, (string) ($in['order_id'] ?? ''));
        if (!$p) jsonOut(404, ['error' => 'Tagihan tidak ditemukan']);
        if ($p['status'] === 'pending') {
            $pdo->prepare("UPDATE pembayaran SET status = 'batal' WHERE id_pembayaran = :i AND status = 'pending'")->execute(['i' => $p['id_pembayaran']]);
            try { midtransRequest('POST', '/v2/' . rawurlencode($p['order_id']) . '/cancel'); } catch (Throwable $e) {}
        }
        jsonOut(200, ['ok' => true]);
    }

    jsonOut(400, ['error' => 'Aksi tidak dikenal']);
}

jsonOut(405, ['error' => 'Metode tidak didukung']);