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
$dbname = ltrim($parts['path'] ?? '/twinklecam', '/');
$user   = $parts['user'] ?? 'postgres';
$pass   = $parts['pass'] ?? '';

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