<?php
/* Webhook notifikasi pembayaran dari Midtrans.
   Atur di dashboard Midtrans: Settings > Configuration > Payment Notification URL = https://DOMAINMU/api/midtrans-notif
   Keamanan: (1) tanda tangan SHA512 diperiksa; (2) status dikonfirmasi ulang langsung ke API Midtrans; (3) jumlah harus cocok. */
header('Content-Type: application/json');
require_once dirname(__DIR__) . '/config/db.php';
require_once dirname(__DIR__) . '/config/pembayaran.php';

$n = json_decode(file_get_contents('php://input'), true);
if (!is_array($n) || !midtransSignatureValid($n)) {
    http_response_code(403);
    echo json_encode(['error' => 'Tanda tangan tidak valid']);
    exit;
}

$orderId = (string) ($n['order_id'] ?? '');
try {
    $st = midtransRequest('GET', '/v2/' . rawurlencode($orderId) . '/status');
    $q = $pdo->prepare('SELECT jumlah FROM pembayaran WHERE order_id = :o');
    $q->execute(['o' => $orderId]);
    $jumlah = $q->fetchColumn();
    if ($jumlah !== false && ($st['order_id'] ?? '') === $orderId && (int) round((float) ($st['gross_amount'] ?? 0)) === (int) $jumlah) {
        terapkanStatusPembayaran($pdo, $orderId, (string) ($st['transaction_status'] ?? ''), $st['fraud_status'] ?? null);
    }
} catch (Throwable $e) {
    error_log('[midtrans-notif] ' . $e->getMessage());
    http_response_code(500); /* Midtrans akan mengirim ulang notifikasi */
    echo json_encode(['error' => 'Gagal memproses']);
    exit;
}
echo json_encode(['ok' => true]);