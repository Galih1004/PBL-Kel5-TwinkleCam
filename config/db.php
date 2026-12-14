<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Baca file .env di folder utama proyek
$envFile = dirname(__DIR__) . '/.env';
if (file_exists($envFile)) {
    foreach (file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#') || !str_contains($line, '=')) {
            continue;
        }
        [$key, $val] = explode('=', $line, 2);
        $key = trim($key);
        $val = trim($val, " \t\n\r\0\x0B\"'");
        if (!isset($_ENV[$key])) {
            $_ENV[$key] = $val;
            putenv("$key=$val");
        }
    }
}

$dbUrl = getenv('DATABASE_URL') ?: 'postgresql://postgres:12345@localhost:5432/twinklecam';
$parts = parse_url($dbUrl);

$host   = $parts['host'] ?? 'localhost';
$port   = $parts['port'] ?? 5432;
$dbname = rawurldecode(ltrim($parts['path'] ?? '/twinklecam', '/'));
$user   = rawurldecode($parts['user'] ?? 'postgres');
$pass   = rawurldecode($parts['pass'] ?? ''); // password boleh berisi karakter khusus bila ditulis URL-encoded (@ jadi %40)

try {
    $pdo = new PDO(
        "pgsql:host=$host;port=$port;dbname=$dbname",
        $user,
        $pass,
        [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]
    );
} catch (PDOException $e) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Koneksi database gagal: ' . $e->getMessage()]);
    exit;
}

function base64UrlEncode(string $data): string {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function base64UrlDecode(string $data): string {
    $pad = strlen($data) % 4;
    if ($pad) {
        $data .= str_repeat('=', 4 - $pad);
    }
    return base64_decode(strtr($data, '-_', '+/'));
}

function createJwt(array $payload, string $secret): string {
    $header = base64UrlEncode(json_encode(['typ' => 'JWT', 'alg' => 'HS256']));
    $payload['exp'] = time() + (7 * 24 * 60 * 60);
    $body = base64UrlEncode(json_encode($payload));
    $sig  = base64UrlEncode(hash_hmac('sha256', "$header.$body", $secret, true));
    return "$header.$body.$sig";
}

function verifyJwt(string $token, string $secret): ?array {
    $parts = explode('.', $token);
    if (count($parts) !== 3) return null;
    [$header, $body, $sig] = $parts;
    $expected = base64UrlEncode(hash_hmac('sha256', "$header.$body", $secret, true));
    if (!hash_equals($expected, $sig)) return null;
    $data = json_decode(base64UrlDecode($body), true);
    if (!is_array($data) || ($data['exp'] ?? 0) < time()) return null;
    return $data;
}

function getAuthUser(): ?array {
    if (!empty($_SESSION['user']['id_pengguna'])) {
        return $_SESSION['user'];
    }
    $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? ($_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
    if ($authHeader === '' && function_exists('getallheaders')) {
        foreach (getallheaders() as $k => $v) {
            if (strtolower($k) === 'authorization') {
                $authHeader = $v;
                break;
            }
        }
    }
    if (preg_match('/Bearer\s+(\S+)/i', $authHeader, $m)) {
        $secret  = getenv('JWT_SECRET') ?: 'twinklecam_secret_key_2026';
        $payload = verifyJwt($m[1], $secret);
        if ($payload && !empty($payload['id_pengguna'])) {
            return $payload;
        }
    }
    return null;
}

/* Aturan verifikasi: ubah di sini kalau kebijakannya berubah */
function emailPerluVerifikasi(string $email): bool {
    return !preg_match('/@(gmail|googlemail)\.com$/i', $email); // versi Anda
    // return true;  // versi lebih aman: semua email+password wajib verifikasi
}

function buatTokenVerifikasi(): array {
    $token = bin2hex(random_bytes(32));
    return [$token, hash('sha256', $token)]; // kirim $token, simpan hash-nya
}

/* ---------------------------------------------------------------------
    membership & admin
   --------------------------------------------------------------------- */

/* Pastikan kolom profil tambahan (no_hp, url_foto TEXT) tersedia pada skema lama maupun baru. */
function ensureProfilColumns(PDO $pdo): void {
    static $checked = false;
    if ($checked) return;
    $checked = true;
    try {
        $pdo->exec("ALTER TABLE pengguna ADD COLUMN IF NOT EXISTS no_hp VARCHAR(25) NULL");
        $pdo->exec("ALTER TABLE pengguna ALTER COLUMN url_foto TYPE TEXT");
    } catch (Throwable $e) {
        // Abaikan jika kolom sudah sesuai atau hak akses ALTER terbatas
    }
}

/* Pengguna yang sedang login + data segarnya dari database (role dibaca dari DB, bukan dari token/localStorage). */
function currentUserRow(PDO $pdo): ?array {
    $auth = getAuthUser();
    if (!$auth) return null;
    ensureProfilColumns($pdo);
    $stmt = $pdo->prepare('SELECT id_pengguna, nama, email, url_foto, no_hp, provider, role FROM pengguna WHERE id_pengguna = :id');
    $stmt->execute(['id' => (int) $auth['id_pengguna']]);
    return $stmt->fetch() ?: null;
}

/* Hentikan request dengan JSON error kalau bukan admin. Mengembalikan baris pengguna admin. */
function requireAdmin(PDO $pdo): array {
    $u = currentUserRow($pdo);
    if (!$u) {
        http_response_code(401);
        echo json_encode(['error' => 'Silakan login terlebih dahulu']);
        exit;
    }
    if (($u['role'] ?? 'user') !== 'admin') {
        http_response_code(403);
        echo json_encode(['error' => 'Khusus admin']);
        exit;
    }
    return $u;
}

/* Paket aktif pengguna: baris paket_membership + 'berakhir'. Tanpa langganan aktif => Bronze. */
function activePlan(PDO $pdo, int $idPengguna): array {
    /* Admin otomatis berstatus Platinum, tidak perlu membeli paket. */
    $r = $pdo->prepare('SELECT role FROM pengguna WHERE id_pengguna = :id');
    $r->execute(['id' => $idPengguna]);
    if ($r->fetchColumn() === 'admin') {
        return $pdo->query("SELECT kode, nama, tingkat, harga_bulanan, kuota_album, fitur, NULL AS mulai, NULL AS berakhir FROM paket_membership WHERE kode = 'platinum'")->fetch();
    }
    
    $stmt = $pdo->prepare(
        "SELECT p.kode, p.nama, p.tingkat, p.harga_bulanan, p.kuota_album, p.fitur, l.mulai, l.berakhir
         FROM langganan l JOIN paket_membership p ON p.kode = l.kode_paket
         WHERE l.id_pengguna = :id AND l.status = 'aktif' AND (l.berakhir IS NULL OR l.berakhir > NOW())
         ORDER BY p.tingkat DESC LIMIT 1"
    );
    $stmt->execute(['id' => $idPengguna]);
    $row = $stmt->fetch();
    if (!$row) {
        $row = $pdo->query("SELECT kode, nama, tingkat, harga_bulanan, kuota_album, fitur, NULL AS mulai, NULL AS berakhir FROM paket_membership WHERE kode = 'bronze'")->fetch();
    }
    return $row;
}

/* Masa simpan album maksimal 2 minggu (14 hari); lewat dari itu foto otomatis disembunyikan (hide). */
define('ALBUM_RETENTION_DAYS', 14);

function sesiVisibleSql(string $alias = 's'): string {
    $t    = sesiTimeSql($alias);
    $days = ALBUM_RETENTION_DAYS;
    return "COALESCE((to_jsonb($alias)->>'disembunyikan')::boolean, FALSE) = FALSE AND ($t IS NULL OR $t >= NOW() - INTERVAL '$days days')";
}

/* Jumlah foto aktif (belum disembunyikan / <= 2 minggu) milik pengguna. */
function countPhotos(PDO $pdo, int $idPengguna): int {
    $vis  = sesiVisibleSql('s');
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM sesi_foto s WHERE s.id_pengguna = :id AND $vis");
    $stmt->execute(['id' => $idPengguna]);
    return (int) $stmt->fetchColumn();
}

/* Waktu pembuatan sesi_foto. Skema repo memakai waktu_mulai, tetapi album.php lama memakai created_at/waktu_sesi;
   to_jsonb() membuat kueri tetap jalan di keduanya (kolom yang tidak ada hasilnya NULL, bukan error). */
function sesiTimeSql(string $alias = 's'): string {
    return "COALESCE((to_jsonb($alias)->>'waktu_mulai'), (to_jsonb($alias)->>'created_at'), (to_jsonb($alias)->>'waktu_sesi'))::timestamp";
}
function penggunaJoinSql(string $alias = 'p'): string {
    return "COALESCE((to_jsonb($alias)->>'dibuat_pada'), (to_jsonb($alias)->>'created_at'))::timestamp";
}
