<?php
require_once dirname(__DIR__) . '/config/db.php';
$token = $_GET['token'] ?? '';
$stmt = $pdo->prepare(
  "UPDATE pengguna SET email_terverifikasi = TRUE, token_verifikasi = NULL, token_kedaluwarsa = NULL
   WHERE token_verifikasi = :h AND token_kedaluwarsa > NOW()"
);
$stmt->execute(['h' => hash('sha256', $token)]);
header('Location: /akun/login.php?verified=' . ($stmt->rowCount() ? '1' : '0'));