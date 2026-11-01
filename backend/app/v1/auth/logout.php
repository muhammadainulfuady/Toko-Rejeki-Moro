<?php
/**
 * Endpoint: Logout Pengguna (PPL-01 / Issue #5)
 * Method: POST
 * URL: /app/v1/auth/logout.php
 */

require_once __DIR__ . '/../../../helpers/response.php';

// Pastikan method adalah POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan POST', null);
}

// Inisialisasi session PHP jika belum
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Hapus seluruh session
$_SESSION = [];
if (ini_get("session.use_cookies")) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000,
        $params["path"], $params["domain"],
        $params["secure"], $params["httponly"]
    );
}
session_destroy();

sendResponse('OK', 200, 'Logout berhasil', null);
