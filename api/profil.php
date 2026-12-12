<?php
/* Rev18 — Profil pengguna + membership.
   GET  /api/profil.php                          -> data profil, paket aktif, pemakaian album, daftar paket
   POST /api/profil.php {action:"subscribe", paket:"silver"}  -> ganti paket ("bronze" = batalkan langganan berbayar)
   CATATAN: belum ada payment gateway. Berlangganan langsung aktif 30 hari (mode demo/simulasi). */
header('Content-Type: application/json');
header('Cache-Control: no-store');
require_once dirname(__DIR__) . '/config/db.php';

$me = currentUserRow($pdo);
if (!$me) {
    http_response_code(401);
    echo json_encode(['error' => 'Silakan login terlebih dahulu']);
    exit;
}
$uid = (int) $me['id_pengguna'];

function profilPayload(PDO $pdo, array $me): array {
    $uid  = (int) $me['id_pengguna'];
    $plan = activePlan($pdo, $uid);
    $t    = sesiTimeSql('s');

    $vis  = sesiVisibleSql('s');
    $stmt = $pdo->prepare(
        "SELECT COUNT(*) FILTER (WHERE $vis) AS total,
                COUNT(*) FILTER (WHERE $vis AND $t >= date_trunc('month', NOW())) AS bulan_ini,
                MAX($t) FILTER (WHERE $vis) AS terakhir
         FROM sesi_foto s WHERE s.id_pengguna = :id"
    );
    $stmt->execute(['id' => $uid]);
    $use = $stmt->fetch();

    $stmt = $pdo->prepare('SELECT ' . penggunaJoinSql('p') . ' AS bergabung FROM pengguna p WHERE p.id_pengguna = :id');
    $stmt->execute(['id' => $uid]);
    $bergabung = $stmt->fetchColumn();

    $paket = $pdo->query('SELECT kode, nama, tingkat, harga_bulanan, kuota_album, fitur FROM paket_membership ORDER BY tingkat')->fetchAll();
    foreach ($paket as &$p) {
        $p['fitur'] = json_decode($p['fitur'], true) ?: [];
        $p['tingkat'] = (int) $p['tingkat'];
        $p['harga_bulanan'] = (int) $p['harga_bulanan'];
        $p['kuota_album'] = $p['kuota_album'] === null ? null : (int) $p['kuota_album'];
    }
    unset($p);

    return [
        'user' => [
            'id_pengguna' => $uid,
            'nama'        => $me['nama'],
            'email'       => $me['email'],
            'foto'        => $me['url_foto'],
            'provider'    => $me['provider'],
            'role'        => $me['role'],
            'bergabung'   => $bergabung,
        ],
        'paket_aktif' => [
            'kode'     => $plan['kode'],
            'nama'     => $plan['nama'],
            'tingkat'  => (int) $plan['tingkat'],
            'mulai'    => $plan['mulai'],
            'berakhir' => $plan['berakhir'],
        ],
        'pemakaian' => [
            'foto'      => (int) $use['total'],
            'bulan_ini' => (int) $use['bulan_ini'],
            'terakhir'  => $use['terakhir'],
            'kuota'     => $plan['kuota_album'] === null ? null : (int) $plan['kuota_album'],
        ],
        'paket' => $paket,
    ];
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    echo json_encode(profilPayload($pdo, $me));
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $in    = json_decode(file_get_contents('php://input'), true) ?? [];
    $kode  = strtolower(trim((string) ($in['paket'] ?? '')));
    if (($in['action'] ?? '') !== 'subscribe') {
        http_response_code(400);
        echo json_encode(['error' => 'Aksi tidak dikenal']);
        exit;
    }
    $cek = $pdo->prepare('SELECT kode, nama, tingkat FROM paket_membership WHERE kode = :k');
    $cek->execute(['k' => $kode]);
    $target = $cek->fetch();
    if (!$target) {
        http_response_code(400);
        echo json_encode(['error' => 'Paket tidak ditemukan']);
        exit;
    }

    if (($me['role'] ?? 'user') === 'admin') {
        http_response_code(400);
        echo json_encode(['error' => 'Admin otomatis berstatus Platinum']);
        exit;
    }
    if ($kode !== 'bronze') {
        http_response_code(402);
        echo json_encode(['error' => 'Paket ini berbayar', 'kode' => 'perlu_pembayaran']);
        exit;
    }

    $pdo->beginTransaction();
    try {
        /* Tutup langganan aktif lama (termasuk yang sudah lewat masa berlaku), lalu buat yang baru. */
        $pdo->prepare("UPDATE langganan SET status = CASE WHEN berakhir IS NOT NULL AND berakhir <= NOW() THEN 'berakhir' ELSE 'batal' END,
                              berakhir = LEAST(COALESCE(berakhir, NOW()), NOW())
                       WHERE id_pengguna = :id AND status = 'aktif'")->execute(['id' => $uid]);
        if ($kode !== 'bronze') {
            $pdo->prepare("INSERT INTO langganan (id_pengguna, kode_paket, berakhir)
                           VALUES (:id, :k, NOW() + INTERVAL '30 days')")->execute(['id' => $uid, 'k' => $kode]);
        }
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        http_response_code(500);
        echo json_encode(['error' => 'Gagal mengubah paket']);
        exit;
    }
    echo json_encode(profilPayload($pdo, $me));
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Metode tidak didukung']);
