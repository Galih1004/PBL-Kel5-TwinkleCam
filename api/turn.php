<?php
/* Mengeluarkan kredensial TURN sementara untuk WebRTC (Kirim ke HP & Foto bersama Teman).
   Rahasia provider TURN hanya ada di environment server, tidak pernah masuk ke file JS publik.

   Pilih SALAH SATU provider (set di Coolify -> Environment Variables):

   A) Cloudflare Realtime TURN (gratis 1 TB/bulan)
        CF_TURN_KEY_ID     = Turn Token ID
        CF_TURN_API_TOKEN  = API Token

   B) Metered.ca (gratis 20 GB/bulan)
        METERED_APP        = nama aplikasi, mis. "twinklecam"  (-> twinklecam.metered.live)
        METERED_API_KEY    = API key
*/
header('Content-Type: application/json');
header('Cache-Control: no-store');

function http_json(string $url, array $opt = []): ?array {
    $ch = curl_init($url);
    curl_setopt_array($ch, $opt + [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 6,
        CURLOPT_CONNECTTIMEOUT => 4,
    ]);
    $res  = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($res === false || $code < 200 || $code >= 300) return null;
    $j = json_decode($res, true);
    return is_array($j) ? $j : null;
}

$servers = [];

$cfId  = getenv('CF_TURN_KEY_ID');
$cfTok = getenv('CF_TURN_API_TOKEN');
$mApp  = getenv('METERED_APP');
$mKey  = getenv('METERED_API_KEY');

if ($cfId && $cfTok) {
    $j = http_json(
        'https://rtc.live.cloudflare.com/v1/turn/keys/' . rawurlencode($cfId) . '/credentials/generate-ice-servers',
        [
            CURLOPT_POST       => true,
            CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $cfTok, 'Content-Type: application/json'],
            CURLOPT_POSTFIELDS => json_encode(['ttl' => 86400]),
        ]
    );
    // Bentuk respons: { "iceServers": [ {urls:[stun...]}, {urls:[turn...], username, credential} ] }
    if ($j && !empty($j['iceServers'])) {
        $servers = isset($j['iceServers'][0]) ? $j['iceServers'] : [$j['iceServers']];
    }
} elseif ($mApp && $mKey) {
    $j = http_json('https://' . rawurlencode($mApp) . '.metered.live/api/v1/turn/credentials?apiKey=' . rawurlencode($mKey));
    if ($j) $servers = $j; // array of iceServers
}

if (!$servers) {
    http_response_code(503);
    echo json_encode(['iceServers' => [], 'error' => 'TURN belum dikonfigurasi di server']);
    exit;
}
echo json_encode(['iceServers' => $servers]);
