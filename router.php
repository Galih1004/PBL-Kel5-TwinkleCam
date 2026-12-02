<?php
$uri = urldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
$fullPath = __DIR__ . $uri;

// 1. Layani file statis langsung (CSS, JS, gambar, GIF)
if ($uri !== '/' && file_exists($fullPath) && !is_dir($fullPath)) {
    return false;
}

// 2. Arahkan /api/nama -> /api/nama.php
if (str_starts_with($uri, '/api/')) {
    $apiFile = __DIR__ . $uri . '.php';
    if (file_exists($apiFile)) {
        require $apiFile;
        exit;
    }
    http_response_code(404);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Endpoint API tidak ditemukan']);
    exit;
}

// 3. Arahkan halaman bersih (misal /akun/login -> /akun/login.php atau /akun/login/index.php)
if (file_exists($fullPath . '.php')) {
    require $fullPath . '.php';
    exit;
}
if (is_dir($fullPath) && file_exists($fullPath . '/index.php')) {
    require $fullPath . '/index.php';
    exit;
}

http_response_code(404);
echo '404 Halaman tidak ditemukan';