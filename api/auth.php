<?php
header('Content-Type: application/json');
require_once dirname(__DIR__) . '/config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Gunakan metode POST']);
    exit;
}

$input  = json_decode(file_get_contents('php://input'), true) ?? [];
$action = $input['action'] ?? 'login';
$email  = strtolower(trim($input['email'] ?? ''));
$pass   = $input['password'] ?? '';

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($pass) < 6) {
    http_response_code(400);
    echo json_encode(['error' => 'Email tidak valid atau password minimal 6 karakter']);
    exit;
}

if ($action === 'signup') {
    $nama = trim($input['name'] ?? explode('@', $email)[0]);
    $cek  = $pdo->prepare('SELECT id_pengguna FROM pengguna WHERE email = :email');
    $cek->execute(['email' => $email]);

    if ($cek->fetch()) {
        http_response_code(409);
        echo json_encode(['error' => 'Email sudah terdaftar. Silakan login.']);
        exit;
    }

    $hash = password_hash($pass, PASSWORD_BCRYPT);
    $perlu = emailPerluVerifikasi($email);
    [$tokenVerif, $tokenHash] = buatTokenVerifikasi();

    $stmt = $pdo->prepare(
        "INSERT INTO pengguna (nama, email, password, provider, email_terverifikasi, token_verifikasi, token_kedaluwarsa)
         VALUES (:nama, :email, :password, 'local', :ok, :th,
                 CASE WHEN :ok2 THEN NULL ELSE NOW() + INTERVAL '24 hours' END)
         RETURNING id_pengguna, nama, email, url_foto, role"
    );
    $stmt->execute([
        'nama'     => $nama,
        'email'    => $email,
        'password' => $hash,
        'ok'       => $perlu ? 'false' : 'true',
        'ok2'      => $perlu ? 'false' : 'true',
        'th'       => $perlu ? $tokenHash : null,
    ]);
    $user = $stmt->fetch();

    if ($perlu) {
        kirimEmailVerifikasi($email, $nama, $tokenVerif);
        http_response_code(202);
        echo json_encode(['needVerification' => true, 'email' => $email]);
        exit;
    }
} else {
    $stmt = $pdo->prepare('SELECT id_pengguna, nama, email, password, url_foto, role, email_terverifikasi FROM pengguna WHERE email = :email');
    $stmt->execute(['email' => $email]);
    $user = $stmt->fetch();

    if (!$user || empty($user['password']) || !password_verify($pass, $user['password'])) {
        http_response_code(401);
        echo json_encode(['error' => 'Email atau password salah']);
        exit;
    }

    // Aturan verifikasi: tolak login kalau email wajib verifikasi tapi belum terverifikasi
    if (emailPerluVerifikasi($user['email']) && empty($user['email_terverifikasi'])) {
        http_response_code(403);
        echo json_encode([
            'error' => 'Email belum diverifikasi. Cek kotak masuk atau folder spam Anda.',
            'code'  => 'EMAIL_BELUM_TERVERIFIKASI',
        ]);
        exit;
    }
}

$secret = getenv('JWT_SECRET') ?: 'twinklecam_secret_key_2026';
$token  = createJwt(['id_pengguna' => $user['id_pengguna'], 'email' => $user['email']], $secret);

$_SESSION['user'] = [
    'id_pengguna' => $user['id_pengguna'],
    'name'        => $user['nama'],
    'email'       => $user['email'],
    'picture'     => $user['url_foto'] ?? '',
    'role'        => $user['role'] ?? 'user',
];

echo json_encode([
    'id_pengguna' => $user['id_pengguna'],
    'name'        => $user['nama'],
    'email'       => $user['email'],
    'picture'     => $user['url_foto'] ?? '',
    'role'        => $user['role'] ?? 'user',
    'token'       => $token,
]);