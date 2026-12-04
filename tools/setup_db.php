<?php
/* TWINKLE CAM — Setup database PostgreSQL sekali jalan.
   Pakai:   php tools/setup_db.php
   Isi password PostgreSQL saat ditanya. Skrip ini: membuat database, menjalankan 3 berkas SQL, dan menulis file .env.
   Menjadikan admin (setelah akun itu Sign Up):   php tools/setup_db.php --admin=emailkamu@gmail.com
   Opsi tanpa pertanyaan: --host= --port= --user= --pass= --db=  */
if (PHP_SAPI !== 'cli') { exit("Jalankan lewat terminal: php tools/setup_db.php\n"); }
if (!extension_loaded('pdo_pgsql')) {
    exit("Ekstensi pdo_pgsql belum aktif di PHP.\nBuka php.ini, hapus tanda ; di depan 'extension=pdo_pgsql' dan 'extension=pgsql', lalu jalankan lagi.\n(Cek dengan: php -m)\n");
}
$root = dirname(__DIR__);
$opt  = [];
foreach (array_slice($argv, 1) as $a) {
    if (preg_match('/^--([a-z]+)=(.*)$/', $a, $m)) $opt[$m[1]] = $m[2];
}
function ask(string $q, string $def = ''): string {
    echo $q . ($def !== '' ? " [$def]" : '') . ': ';
    $v = trim((string) fgets(STDIN));
    return $v === '' ? $def : $v;
}
function connect(string $host, string $port, string $db, string $user, string $pass): PDO {
    return new PDO("pgsql:host=$host;port=$port;dbname=$db", $user, $pass, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
}

/* Mode: jadikan admin, memakai DATABASE_URL dari .env */
if (isset($opt['admin'])) {
    $env = @file_get_contents("$root/.env") ?: '';
    if (!preg_match('/^DATABASE_URL=(.+)$/m', $env, $m)) exit("File .env belum ada. Jalankan dulu: php tools/setup_db.php\n");
    $p = parse_url(trim($m[1], " \"'\r"));
    try {
        $pdo = connect($p['host'] ?? 'localhost', (string) ($p['port'] ?? 5432), rawurldecode(ltrim($p['path'] ?? '', '/')), rawurldecode($p['user'] ?? ''), rawurldecode($p['pass'] ?? ''));
    } catch (PDOException $e) { exit('Gagal terhubung: ' . $e->getMessage() . "\n"); }
    $st = $pdo->prepare("UPDATE pengguna SET role = 'admin' WHERE email = :e");
    $st->execute(['e' => strtolower(trim($opt['admin']))]);
    exit($st->rowCount() ? "OK: {$opt['admin']} sekarang admin. Login ulang di web.\n" : "Email itu belum terdaftar. Sign Up dulu di web, lalu jalankan perintah ini lagi.\n");
}

echo "== Setup database Twinkle Cam (PostgreSQL) ==\n";
$host = $opt['host'] ?? ask('Host', 'localhost');
$port = $opt['port'] ?? ask('Port', '5432');
$user = $opt['user'] ?? ask('User', 'postgres');
$pass = $opt['pass'] ?? ask("Password PostgreSQL untuk user '$user'");
$db   = $opt['db']   ?? ask('Nama database', 'twinklecam');
if (!preg_match('/^[A-Za-z0-9_]+$/', $db)) exit("Nama database hanya boleh huruf, angka, dan _.\n");

try {
    $admin = connect($host, $port, 'postgres', $user, $pass);
} catch (PDOException $e) {
    exit("\nGagal terhubung ke PostgreSQL: " . $e->getMessage() . "\nPeriksa host, port, user, dan password (PostgreSQL harus sedang berjalan).\n");
}
$exists = $admin->prepare('SELECT 1 FROM pg_database WHERE datname = :d');
$exists->execute(['d' => $db]);
if (!$exists->fetchColumn()) {
    $admin->exec('CREATE DATABASE "' . $db . '"');
    echo "Database '$db' dibuat.\n";
} else {
    echo "Database '$db' sudah ada, dipakai.\n";
}
$pdo = connect($host, $port, $db, $user, $pass);

$hasTables = (bool) $pdo->query("SELECT to_regclass('public.pengguna')")->fetchColumn();
if ($hasTables) {
    echo "Tabel sudah ada, db_twinklecam.sql DILEWATI supaya data tidak terhapus.\n";
} else {
    $pdo->exec(file_get_contents("$root/sql/db_twinklecam.sql"));
    echo "Tabel dasar dibuat.\n";
}
foreach (['rev18_membership.sql', 'rev18_kompatibel.sql'] as $f) {
    $pdo->exec(file_get_contents("$root/sql/$f"));
    echo "Dijalankan: $f\n";
}

/* Tulis .env (jaga isi lama bila ada: hanya DATABASE_URL diganti) */
$url = 'postgresql://' . rawurlencode($user) . ':' . rawurlencode($pass) . "@$host:$port/$db";
$envFile = "$root/.env";
$lines = file_exists($envFile) ? file($envFile, FILE_IGNORE_NEW_LINES) : [];
$out = []; $done = false; $hasJwt = false; $hasG = false;
foreach ($lines as $l) {
    if (str_starts_with($l, 'DATABASE_URL=')) { $out[] = "DATABASE_URL=$url"; $done = true; continue; }
    if (str_starts_with($l, 'JWT_SECRET=')) $hasJwt = true;
    if (str_starts_with($l, 'GOOGLE_CLIENT_ID=')) $hasG = true;
    $out[] = $l;
}
if (!$done) array_unshift($out, "DATABASE_URL=$url");
if (!$hasJwt) $out[] = 'JWT_SECRET=' . bin2hex(random_bytes(32));
if (!$hasG) $out[] = 'GOOGLE_CLIENT_ID=';
file_put_contents($envFile, implode("\n", $out) . "\n");
echo ".env ditulis ($envFile).\n\nSelesai. Jalankan web:  php -S localhost:8000 router.php\nLalu Sign Up di http://localhost:8000. Setelah itu jadikan dirimu admin:\n  php tools/setup_db.php --admin=emailkamu@gmail.com\n";
