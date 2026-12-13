<?php
/* Pengiriman email lewat Resend (HTTP API, tanpa library tambahan).
   Env yang dibutuhkan: RESEND_API_KEY, MAIL_FROM, APP_URL */

function kirimEmail(string $to, string $subject, string $html, string $text = ''): void {
    $key  = getenv('RESEND_API_KEY');
    $from = getenv('MAIL_FROM');
    if (!$key || !$from) {
        throw new RuntimeException('RESEND_API_KEY atau MAIL_FROM belum diisi di server');
    }

    $ch = curl_init('https://api.resend.com/emails');
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 15,
        CURLOPT_HTTPHEADER     => [
            'Authorization: Bearer ' . $key,
            'Content-Type: application/json',
        ],
        CURLOPT_POSTFIELDS     => json_encode([
            'from'    => $from,
            'to'      => [$to],
            'subject' => $subject,
            'html'    => $html,
            'text'    => $text !== '' ? $text : trim(strip_tags($html)),
        ]),
    ]);
    $res  = curl_exec($ch);
    $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $err  = curl_error($ch);
    curl_close($ch);

    if ($res === false) {
        throw new RuntimeException('Tidak dapat menghubungi Resend: ' . $err);
    }
    if ($code < 200 || $code >= 300) {
        throw new RuntimeException('Resend menolak (HTTP ' . $code . '): ' . $res);
    }
}

function kirimEmailVerifikasi(string $email, string $nama, string $token): void {
    $base = rtrim((string) getenv('APP_URL'), '/');
    if ($base === '') {
        throw new RuntimeException('APP_URL belum diisi di server');
    }
    $link = $base . '/api/verify-email.php?token=' . urlencode($token);
    $nm   = htmlspecialchars($nama, ENT_QUOTES, 'UTF-8');

    $html = '<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;line-height:1.5">'
          . '<h2>Verifikasi email TwinkleCam</h2>'
          . '<p>Halo ' . $nm . ',</p>'
          . '<p>Terima kasih sudah mendaftar. Klik tombol di bawah untuk memverifikasi email Anda. Tautan berlaku 24 jam.</p>'
          . '<p><a href="' . $link . '" style="display:inline-block;padding:12px 20px;background:#6d28d9;color:#fff;text-decoration:none;border-radius:8px">Verifikasi email</a></p>'
          . '<p style="font-size:12px;color:#666">Jika tombol tidak berfungsi, salin tautan ini ke browser:<br>' . $link . '</p>'
          . '<p style="font-size:12px;color:#666">Abaikan email ini jika Anda tidak merasa mendaftar.</p>'
          . '</div>';

    kirimEmail($email, 'Verifikasi email TwinkleCam', $html);
}
