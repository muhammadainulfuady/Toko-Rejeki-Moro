<?php
/**
 * Single Entry Point Backend
 * Toko Rejeki Moro
 */

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

// Jika pengguna membuka root (http://localhost:8000/), arahkan langsung ke Swagger UI Docs
if ($uri === '/' || $uri === '') {
    header('Location: /docs/index.html');
    exit();
}

// Jika request mengarah ke file/folder statis nyata (misal /docs/index.html, /uploads/...), biarkan dilayani langsung
if (file_exists(__DIR__ . $uri)) {
    return false;
}

// Muat helper response & CORS secara global
require_once __DIR__ . '/helpers/response.php';

// Muat Router dan jalankan rute
$router = require_once __DIR__ . '/routes/api.php';
$router->run();
