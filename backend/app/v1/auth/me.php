<?php
/**
 * Endpoint: Cek Sesi Pengguna Aktif (PPL-01 / Issue #5)
 * Method: GET
 * URL: /app/v1/auth/me.php
 */

require_once __DIR__ . '/../../../helpers/response.php';

// Pastikan method adalah GET
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan GET', null);
}

// Inisialisasi session PHP
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Cek apakah ada session user aktif
if (isset($_SESSION['user']) && !empty($_SESSION['user'])) {
    sendResponse('OK', 200, 'Sesi pengguna aktif', $_SESSION['user']);
} else {
    sendResponse('error', 401, 'Belum login, silakan login terlebih dahulu', null);
}
