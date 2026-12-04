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
    $stmt = $pdo->prepare(
        "INSERT INTO pengguna (nama, email, password, provider)
         VALUES (:nama, :email, :password, 'local')
         RETURNING id_pengguna, nama, email, url_foto, role"
    );
    $stmt->execute(['nama' => $nama, 'email' => $email, 'password' => $hash]);
    $user = $stmt->fetch();
} else {
    $stmt = $pdo->prepare('SELECT id_pengguna, nama, email, password, url_foto, role FROM pengguna WHERE email = :email');
    $stmt->execute(['email' => $email]);
    $user = $stmt->fetch();

    if (!$user || empty($user['password']) || !password_verify($pass, $user['password'])) {
        http_response_code(401);
        echo json_encode(['error' => 'Email atau password salah']);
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