<?php
/* Rev18 — Panel admin (HANYA BACA). Admin hanya melihat JUMLAH foto per pengguna, tidak pernah isi/URL foto.
   Peran dicek di server pada setiap request (role dibaca dari tabel pengguna).
   GET ?action=ringkasan
   GET ?action=pengguna&q=&paket=&sort=foto|bulan|nama|bergabung|terakhir&dir=asc|desc&halaman=1&per=20 */
header('Content-Type: application/json');
header('Cache-Control: no-store');
require_once dirname(__DIR__) . '/config/db.php';

requireAdmin($pdo);

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Metode tidak didukung']);
    exit;
}

$t       = sesiTimeSql('s');
$joined  = penggunaJoinSql('p');
$planCte = "SELECT DISTINCT ON (x.id_pengguna) x.id_pengguna, x.kode_paket, x.berakhir
            FROM (
                SELECT l.id_pengguna, l.kode_paket, l.berakhir, pm.tingkat
                FROM langganan l JOIN paket_membership pm ON pm.kode = l.kode_paket
                WHERE l.status = 'aktif' AND (l.berakhir IS NULL OR l.berakhir > NOW())
                UNION ALL
                SELECT a.id_pengguna, 'platinum', NULL::timestamp, pm.tingkat
                FROM pengguna a JOIN paket_membership pm ON pm.kode = 'platinum' WHERE a.role = 'admin'
            ) x
            ORDER BY x.id_pengguna, x.tingkat DESC";
$fotoCte = "SELECT s.id_pengguna, COUNT(*) AS total,
                   COUNT(*) FILTER (WHERE $t >= date_trunc('month', NOW())) AS bulan_ini,
                   MAX($t) AS terakhir
            FROM sesi_foto s WHERE s.id_pengguna IS NOT NULL GROUP BY s.id_pengguna";

$action = $_GET['action'] ?? 'pengguna';

if ($action === 'ringkasan') {
    $row = $pdo->query(
        "WITH plan AS ($planCte), foto AS ($fotoCte)
         SELECT COUNT(*) AS pengguna,
                COALESCE(SUM(foto.total), 0) AS foto,
                COUNT(*) FILTER (WHERE foto.terakhir >= NOW() - INTERVAL '7 days') AS aktif_7_hari,
                COUNT(*) FILTER (WHERE COALESCE(plan.kode_paket, 'bronze') <> 'bronze' AND p.role <> 'admin') AS member_berbayar,
                COUNT(*) FILTER (WHERE COALESCE(plan.kode_paket, 'bronze') <> 'bronze') AS non_bronze
         FROM pengguna p
         LEFT JOIN plan ON plan.id_pengguna = p.id_pengguna
         LEFT JOIN foto ON foto.id_pengguna = p.id_pengguna"
    )->fetch();

    $perPaket = $pdo->query(
        "WITH plan AS ($planCte)
         SELECT pm.kode, pm.nama, COUNT(p.id_pengguna) AS jumlah
         FROM paket_membership pm
         LEFT JOIN plan ON plan.kode_paket = pm.kode
         LEFT JOIN pengguna p ON p.id_pengguna = plan.id_pengguna
         WHERE pm.kode <> 'bronze'
         GROUP BY pm.kode, pm.nama, pm.tingkat ORDER BY pm.tingkat"
    )->fetchAll();
    /* Bronze = semua pengguna tanpa langganan berbayar aktif */
    $bronze = (int) $row['pengguna'] - (int) $row['non_bronze'];
    array_unshift($perPaket, ['kode' => 'bronze', 'nama' => 'Bronze', 'jumlah' => $bronze]);
    foreach ($perPaket as &$pp) $pp['jumlah'] = (int) $pp['jumlah'];
    unset($pp);

    echo json_encode([
        'pengguna'        => (int) $row['pengguna'],
        'foto'            => (int) $row['foto'],
        'aktif_7_hari'    => (int) $row['aktif_7_hari'],
        'member_berbayar' => (int) $row['member_berbayar'],
        'per_paket'       => $perPaket,
    ]);
    exit;
}

if ($action === 'pengguna') {
    $q      = trim((string) ($_GET['q'] ?? ''));
    $paket  = strtolower(trim((string) ($_GET['paket'] ?? '')));
    $sorts  = [
        'foto'      => 'jumlah_foto',
        'bulan'     => 'foto_bulan_ini',
        'nama'      => 'p.nama',
        'bergabung' => 'bergabung',
        'terakhir'  => 'terakhir_foto',
    ];
    $sortKey = $sorts[$_GET['sort'] ?? 'foto'] ?? 'jumlah_foto';
    $dir     = strtolower($_GET['dir'] ?? 'desc') === 'asc' ? 'ASC' : 'DESC';
    $per     = max(1, min(100, (int) ($_GET['per'] ?? 20)));
    $hal     = max(1, (int) ($_GET['halaman'] ?? 1));

    $where  = [];
    $params = [];
    if ($q !== '') {
        $like = '%' . strtr(mb_substr($q, 0, 80), ['\\' => '\\\\', '%' => '\\%', '_' => '\\_']) . '%';
        $where[] = '(p.nama ILIKE :q OR p.email ILIKE :q)';
        $params['q'] = $like;
    }
    if ($paket !== '') {
        $where[] = "COALESCE(plan.kode_paket, 'bronze') = :paket";
        $params['paket'] = $paket;
    }
    $whereSql = $where ? 'WHERE ' . implode(' AND ', $where) : '';

    $sql = "WITH plan AS ($planCte), foto AS ($fotoCte)
            SELECT p.id_pengguna, p.nama, p.email, p.provider, p.role,
                   COALESCE(plan.kode_paket, 'bronze') AS paket,
                   plan.berakhir AS paket_berakhir,
                   COALESCE(foto.total, 0)     AS jumlah_foto,
                   COALESCE(foto.bulan_ini, 0) AS foto_bulan_ini,
                   foto.terakhir               AS terakhir_foto,
                   $joined                     AS bergabung,
                   COUNT(*) OVER()             AS total_baris
            FROM pengguna p
            LEFT JOIN plan ON plan.id_pengguna = p.id_pengguna
            LEFT JOIN foto ON foto.id_pengguna = p.id_pengguna
            $whereSql
            ORDER BY $sortKey $dir NULLS LAST, p.id_pengguna
            LIMIT $per OFFSET " . (($hal - 1) * $per);
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $rows = $stmt->fetchAll();

    $total = $rows ? (int) $rows[0]['total_baris'] : 0;
    foreach ($rows as &$r) {
        unset($r['total_baris']);
        $r['jumlah_foto']    = (int) $r['jumlah_foto'];
        $r['foto_bulan_ini'] = (int) $r['foto_bulan_ini'];
    }
    unset($r);

    echo json_encode(['total' => $total, 'halaman' => $hal, 'per' => $per, 'items' => $rows]);
    exit;
}

http_response_code(400);
echo json_encode(['error' => 'Aksi tidak dikenal']);
