<?php
header('Content-Type: application/json');
require_once dirname(__DIR__) . '/config/db.php';

$authUser = getAuthUser();
if (!$authUser) {
    http_response_code(401);
    echo json_encode(['error' => 'Silakan login terlebih dahulu']);
    exit;
}

$idPengguna = (int) $authUser['id_pengguna'];
$method     = $_SERVER['REQUEST_METHOD'];

function simpanBase64File(?string $dataUrl, string $prefix, string $ext): ?string {
    if (!$dataUrl || !str_contains($dataUrl, ',')) return null;
    [, $encoded] = explode(',', $dataUrl, 2);
    $binary = base64_decode($encoded);
    if ($binary === false) return null;

    $uploadDir = dirname(__DIR__) . '/assets/uploads';
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0777, true);
    }
    $filename = $prefix . '_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
    file_put_contents($uploadDir . '/' . $filename, $binary);
    return '/assets/uploads/' . $filename;
}

if ($method === 'GET') {
    $t   = sesiTimeSql('s');
    $vis = sesiVisibleSql('s');
    $days = ALBUM_RETENTION_DAYS;

    /* Tandai otomatis foto yang sudah lewat 2 minggu (14 hari) sebagai disembunyikan (jika kolom tersedia) */
    try {
        $pdo->prepare(
            "UPDATE sesi_foto s
             SET disembunyikan = TRUE
             WHERE s.id_pengguna = :id
               AND COALESCE(s.disembunyikan, FALSE) = FALSE
               AND $t IS NOT NULL
               AND $t < NOW() - INTERVAL '$days days'"
        )->execute(['id' => $idPengguna]);
    } catch (Throwable $e) {
        /* Abaikan jika kolom disembunyikan belum dimigrasi; filter SQL di bawah tetap menyembunyikan */
    }

    $stmt = $pdo->prepare(
        "SELECT s.*, h.url_foto, h.url_gif,
                $t AS waktu_buat,
                ($t + INTERVAL '$days days') AS waktu_kadaluarsa
         FROM sesi_foto s
         LEFT JOIN hasil_foto h ON h.id_sesi = s.id_sesi
         WHERE s.id_pengguna = :id
           AND $vis
         ORDER BY s.id_sesi DESC"
    );
    $stmt->execute(['id' => $idPengguna]);
    $rows = $stmt->fetchAll();

    $now = time();
    $retentionSec = $days * 86400;

    $result = array_map(function ($r) use ($now, $retentionSec) {
        $rawTime = $r['waktu_buat'] ?? ($r['created_at'] ?? ($r['waktu_mulai'] ?? ($r['waktu_sesi'] ?? null)));
        $tsSec   = $rawTime ? strtotime($rawTime) : $now;
        $expSec  = $tsSec + $retentionSec;
        $daysLeft = max(0, (int) ceil(($expSec - $now) / 86400));
        return [
            'id'        => $r['id_sesi'],
            'photo'     => $r['url_foto'],
            'gif'       => $r['url_gif'],
            'thumb'     => $r['url_foto'],
            'lay'       => $r['layout'] ?? 'strip',
            'layout'    => $r['layout'] ?? 'strip',
            'filter'    => $r['filter'] ?? 'normal',
            'caption'   => $r['caption'] ?? '',
            't'         => $tsSec * 1000,
            'expiresAt' => $expSec * 1000,
            'daysLeft'  => $daysLeft,
        ];
    }, $rows);

    echo json_encode($result);
    exit;
}

if ($method === 'POST') {
    $input   = json_decode(file_get_contents('php://input'), true) ?? [];

    /* Rev18: kuota album sesuai paket membership (NULL = tanpa batas) */
    $plan = activePlan($pdo, $idPengguna);
    if ($plan['kuota_album'] !== null && countPhotos($pdo, $idPengguna) >= (int) $plan['kuota_album']) {
        http_response_code(403);
        echo json_encode([
            'error' => 'Album penuh (' . $plan['kuota_album'] . ' foto untuk paket ' . $plan['nama'] . '). Hapus foto lama atau upgrade paket di halaman Profil.',
            'kode'  => 'album_penuh',
        ]);
        exit;
    }

    $layout  = $input['layout'] ?? ($input['lay'] ?? 'strip');
    $filter  = $input['filter'] ?? 'normal';
    $caption = $input['caption'] ?? '';
    $fotoUrl = simpanBase64File($input['photoData'] ?? ($input['image'] ?? null), 'foto', 'png');
    $gifUrl  = simpanBase64File($input['gifData'] ?? ($input['gif'] ?? null), 'live', 'gif');

    $pdo->beginTransaction();
    try {
        $stmtSesi = $pdo->prepare(
            "INSERT INTO sesi_foto (id_pengguna, layout, filter, caption)
             VALUES (:id_pengguna, :layout, :filter, :caption)
             RETURNING id_sesi"
        );
        $stmtSesi->execute([
            'id_pengguna' => $idPengguna,
            'layout'      => $layout,
            'filter'      => $filter,
            'caption'     => $caption,
        ]);
        $idSesi = (int) $stmtSesi->fetchColumn();

        $stmtHasil = $pdo->prepare(
            "INSERT INTO hasil_foto (id_sesi, url_foto, url_gif)
             VALUES (:id_sesi, :url_foto, :url_gif)"
        );
        $stmtHasil->execute([
            'id_sesi'  => $idSesi,
            'url_foto' => $fotoUrl,
            'url_gif'  => $gifUrl,
        ]);

        if (!empty($input['stickers']) && is_array($input['stickers'])) {
            $stmtStiker = $pdo->prepare(
                "INSERT INTO stiker_terpasang (id_sesi, kode_stiker, pos_x, pos_y)
                 VALUES (:id_sesi, :kode, :x, :y)"
            );
            foreach ($input['stickers'] as $st) {
                $stmtStiker->execute([
                    'id_sesi' => $idSesi,
                    'kode'    => $st['id'] ?? ($st['src'] ?? 'stiker'),
                    'x'       => $st['x'] ?? 0,
                    'y'       => $st['y'] ?? 0,
                ]);
            }
        }

        $pdo->commit();
        echo json_encode([
            'ok'       => true,
            'id'       => $idSesi,
            'id_sesi'  => $idSesi,
            'url_foto' => $fotoUrl,
            'url_gif'  => $gifUrl,
        ]);
    } catch (Throwable $e) {
        $pdo->rollBack();
        http_response_code(500);
        echo json_encode(['error' => 'Gagal menyimpan album: ' . $e->getMessage()]);
    }
    exit;
}

if ($method === 'DELETE') {
    $idSesi = (int) ($_GET['id'] ?? 0);
    $stmt   = $pdo->prepare('DELETE FROM sesi_foto WHERE id_sesi = :id AND id_pengguna = :uid');
    $stmt->execute(['id' => $idSesi, 'uid' => $idPengguna]);
    echo json_encode(['ok' => true]);
    exit;
}