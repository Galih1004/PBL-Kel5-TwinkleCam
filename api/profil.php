<?php
/* Rev20 — Profil pengguna (edit nama, foto profil, nomor HP) + membership.
   GET  /api/profil.php                                        -> data profil, paket aktif, pemakaian album, daftar paket
   POST /api/profil.php (multipart/form-data atau JSON):
        - action="update_profile" (nama, no_hp, foto / hapus_foto) -> perbarui profil pengguna
        - action="subscribe", paket="bronze"                    -> batalkan langganan berbayar */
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
            'no_hp'       => $me['no_hp'] ?? '',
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

function hapusFotoLokalLama(?string $oldUrl): void {
    if (!$oldUrl || !str_starts_with($oldUrl, '/assets/uploads/')) return;
    $baseDir  = realpath(dirname(__DIR__) . '/assets/uploads');
    $filePath = realpath(dirname(__DIR__) . $oldUrl);
    if ($baseDir && $filePath && str_starts_with($filePath, $baseDir . DIRECTORY_SEPARATOR) && is_file($filePath)) {
        @unlink($filePath);
    }
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    echo json_encode(profilPayload($pdo, $me));
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';
    if (stripos($contentType, 'application/json') !== false) {
        $in = json_decode(file_get_contents('php://input'), true) ?? [];
    } else {
        $in = $_POST;
    }

    $action = trim((string) ($in['action'] ?? ''));

    /* ---- Edit Profile: nama, foto profil, dan nomor HP ---- */
    if ($action === 'update_profile') {
        ensureProfilColumns($pdo);

        $nama = trim((string) ($in['nama'] ?? ''));
        $nama = preg_replace('/\s+/u', ' ', $nama);
        if (mb_strlen($nama) < 2 || mb_strlen($nama) > 80) {
            http_response_code(400);
            echo json_encode(['error' => 'Nama wajib diisi (2–80 karakter)']);
            exit;
        }

        $noHp = trim((string) ($in['no_hp'] ?? ''));
        if ($noHp !== '') {
            $digitCount = preg_match_all('/\d/', $noHp);
            if (!preg_match('/^[0-9+\-\s()]{8,25}$/', $noHp) || $digitCount < 8 || $digitCount > 16) {
                http_response_code(400);
                echo json_encode(['error' => 'Nomor HP tidak valid (masukkan 8–16 digit angka)']);
                exit;
            }
        }

        $newFotoUrl = $me['url_foto'] ?? null;
        $hapusFoto  = !empty($in['hapus_foto']) && $in['hapus_foto'] !== 'false' && $in['hapus_foto'] !== '0';

        if (isset($_FILES['foto']) && ($_FILES['foto']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
            $file = $_FILES['foto'];
            if ($file['error'] !== UPLOAD_ERR_OK) {
                http_response_code(400);
                echo json_encode(['error' => 'Gagal mengunggah foto profil']);
                exit;
            }
            if (($file['size'] ?? 0) > 5 * 1024 * 1024) {
                http_response_code(400);
                echo json_encode(['error' => 'Ukuran foto maksimal 5 MB']);
                exit;
            }
            $imgInfo = @getimagesize($file['tmp_name']);
            $mime    = $imgInfo['mime'] ?? '';
            $extMap  = [
                'image/jpeg' => 'jpg',
                'image/png'  => 'png',
                'image/webp' => 'webp',
                'image/gif'  => 'gif',
            ];
            if (!isset($extMap[$mime])) {
                http_response_code(400);
                echo json_encode(['error' => 'Format foto harus JPG, PNG, WEBP, atau GIF']);
                exit;
            }
            $uploadDir = dirname(__DIR__) . '/assets/uploads';
            if (!is_dir($uploadDir)) {
                mkdir($uploadDir, 0777, true);
            }
            $filename = 'profil_' . $uid . '_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . $extMap[$mime];
            $destPath = $uploadDir . '/' . $filename;
            if (!move_uploaded_file($file['tmp_name'], $destPath)) {
                http_response_code(500);
                echo json_encode(['error' => 'Gagal menyimpan file foto profil']);
                exit;
            }
            hapusFotoLokalLama($me['url_foto'] ?? null);
            $newFotoUrl = '/assets/uploads/' . $filename;
        } elseif (!empty($in['fotoData']) && is_string($in['fotoData'])) {
            if (!preg_match('#^data:image/(jpeg|jpg|png|webp|gif);base64,(.+)$#i', $in['fotoData'], $m)) {
                http_response_code(400);
                echo json_encode(['error' => 'Format foto tidak valid']);
                exit;
            }
            $binary = base64_decode($m[2], true);
            if ($binary === false || strlen($binary) > 5 * 1024 * 1024) {
                http_response_code(400);
                echo json_encode(['error' => 'Foto tidak valid atau melebihi 5 MB']);
                exit;
            }
            $ext = strtolower($m[1]) === 'jpeg' ? 'jpg' : strtolower($m[1]);
            $uploadDir = dirname(__DIR__) . '/assets/uploads';
            if (!is_dir($uploadDir)) {
                mkdir($uploadDir, 0777, true);
            }
            $filename = 'profil_' . $uid . '_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
            file_put_contents($uploadDir . '/' . $filename, $binary);
            hapusFotoLokalLama($me['url_foto'] ?? null);
            $newFotoUrl = '/assets/uploads/' . $filename;
        } elseif ($hapusFoto) {
            hapusFotoLokalLama($me['url_foto'] ?? null);
            $newFotoUrl = null;
        }

        $up = $pdo->prepare('UPDATE pengguna SET nama = :nama, no_hp = :no_hp, url_foto = :foto WHERE id_pengguna = :id');
        $up->execute([
            'nama'  => $nama,
            'no_hp' => $noHp !== '' ? $noHp : null,
            'foto'  => $newFotoUrl,
            'id'    => $uid,
        ]);

        if (!empty($_SESSION['user'])) {
            $_SESSION['user']['name']    = $nama;
            $_SESSION['user']['picture'] = $newFotoUrl ?? '';
            $_SESSION['user']['no_hp']   = $noHp;
        }

        $updatedMe = currentUserRow($pdo) ?: array_merge($me, [
            'nama'     => $nama,
            'no_hp'    => $noHp !== '' ? $noHp : null,
            'url_foto' => $newFotoUrl,
        ]);
        echo json_encode(profilPayload($pdo, $updatedMe));
        exit;
    }

    /* ---- Membership: kembali ke Bronze ---- */
    $kode = strtolower(trim((string) ($in['paket'] ?? '')));
    if ($action !== 'subscribe') {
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
