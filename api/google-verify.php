<?php
header('Content-Type: application/json');
header('Cache-Control: no-store');
require_once dirname(__DIR__) . '/config/db.php';

ensureProfilColumns($pdo);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Gunakan POST']);
    exit;
}

$clientId   = getenv('GOOGLE_CLIENT_ID');
$input      = json_decode(file_get_contents('php://input'), true) ?? [];
$credential = $input['credential'] ?? '';

if (!$clientId || !$credential) {
    http_response_code(400);
    echo json_encode(['error' => 'Client ID atau token Google tidak valid']);
    exit;
}

$verifyJson = @file_get_contents('https://oauth2.googleapis.com/tokeninfo?id_token=' . urlencode($credential));
if ($verifyJson === false) {
    http_response_code(401);
    echo json_encode(['error' => 'Token ditolak Google']);
    exit;
}

$t = json_decode($verifyJson, true);
if (($t['aud'] ?? '') !== $clientId || ($t['email_verified'] ?? '') !== 'true') {
    http_response_code(401);
    echo json_encode(['error' => 'Token Google tidak sesuai aplikasi ini']);
    exit;
}

$email   = strtolower($t['email']);
$nama    = substr($t['name'] ?? explode('@', $email)[0], 0, 80);
$picture = (isset($t['picture']) && str_starts_with($t['picture'], 'https://')) ? $t['picture'] : null;

$stmt = $pdo->prepare(
    "INSERT INTO pengguna (nama, email, url_foto, provider, email_terverifikasi)
     VALUES (:nama, :email, :foto, 'google', TRUE)
     ON CONFLICT (email) DO UPDATE
       SET nama = CASE WHEN COALESCE(pengguna.nama, '') <> '' THEN pengguna.nama ELSE EXCLUDED.nama END,
           url_foto = CASE WHEN pengguna.url_foto LIKE '/assets/uploads/%' THEN pengguna.url_foto ELSE COALESCE(EXCLUDED.url_foto, pengguna.url_foto) END,
           -- Google sudah membuktikan pemilik email. Jika akun lama belum terverifikasi
           -- (mungkin dibuat orang lain lewat form), password-nya dihapus.
           password = CASE WHEN pengguna.email_terverifikasi THEN pengguna.password ELSE NULL END,
           email_terverifikasi = TRUE,
           token_verifikasi = NULL,
           token_kedaluwarsa = NULL
     RETURNING id_pengguna, nama, email, url_foto, no_hp, role"
);
$stmt->execute(['nama' => $nama, 'email' => $email, 'foto' => $picture]);
$user = $stmt->fetch();

$secret = getenv('JWT_SECRET') ?: 'twinklecam_secret_key_2026';
$token  = createJwt(['id_pengguna' => $user['id_pengguna'], 'email' => $user['email']], $secret);

$_SESSION['user'] = [
    'id_pengguna' => $user['id_pengguna'],
    'name'        => $user['nama'],
    'email'       => $user['email'],
    'picture'     => $user['url_foto'] ?? '',
    'no_hp'       => $user['no_hp'] ?? '',
    'role'        => $user['role'] ?? 'user',
];

echo json_encode([
    'id_pengguna' => $user['id_pengguna'],
    'name'        => $user['nama'],
    'email'       => $user['email'],
    'picture'     => $user['url_foto'] ?? '',
    'no_hp'       => $user['no_hp'] ?? '',
    'role'        => $user['role'] ?? 'user',
    'token'       => $token,
]);