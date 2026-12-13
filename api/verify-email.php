<?php
require_once dirname(__DIR__) . '/config/db.php';

$token = (string) ($_GET['token'] ?? '');
$ok    = false;

if (preg_match('/^[a-f0-9]{64}$/', $token)) {
    $stmt = $pdo->prepare(
        "UPDATE pengguna
         SET email_terverifikasi = TRUE, token_verifikasi = NULL, token_kedaluwarsa = NULL
         WHERE token_verifikasi = :h AND token_kedaluwarsa > NOW()"
    );
    $stmt->execute(['h' => hash('sha256', $token)]);
    $ok = $stmt->rowCount() > 0;
}

header('Location: /akun/login.php?verified=' . ($ok ? '1' : '0'));
exit;
