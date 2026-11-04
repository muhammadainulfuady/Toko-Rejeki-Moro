<?php
/**
 * Endpoint: Login Pengguna (PPL-01 / Issue #5)
 * Method: POST
 * URL: /app/v1/auth/login.php
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../config/database.php';

// Pastikan method adalah POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan POST', null);
}

// Inisialisasi session PHP
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Jika session user sudah ada, tolak request login/register
if (isset($_SESSION['user'])) {
    sendResponse('error', 400, 'Anda sudah login. Silakan logout terlebih dahulu.', null);
}
// Ambil input JSON
$input = getJsonInput();

$noWhatsapp = trim($input['no_whatsapp'] ?? '');
$password   = trim($input['password'] ?? '');

// 1. Validasi input wajib diisi
if (empty($noWhatsapp) || empty($password)) {
    sendResponse('error', 400, 'Nomor WhatsApp dan password wajib diisi', null);
}

try {
    // 2. Cari pengguna berdasarkan no_whatsapp
    $stmt = $pdo->prepare("SELECT id_pengguna, nama, no_whatsapp, password, peran FROM pengguna WHERE no_whatsapp = :no_whatsapp LIMIT 1");
    $stmt->execute([':no_whatsapp' => $noWhatsapp]);
    $user = $stmt->fetch();

    // Acceptance Criteria 3: Pengguna gagal login jika tidak terdaftar
    if (!$user) {
        sendResponse('error', 404, 'Nomor WhatsApp tidak terdaftar', null);
    }

    // Acceptance Criteria 3: Pengguna gagal login jika password salah
    if (!password_verify($password, $user['password'])) {
        sendResponse('error', 401, 'Password yang Anda masukkan salah', null);
    }

    // Simpan data login ke session PHP
    $_SESSION['user'] = [
        'id_pengguna' => (int)$user['id_pengguna'],
        'nama'        => $user['nama'],
        'no_whatsapp' => $user['no_whatsapp'],
        'peran'       => $user['peran']
    ];

    // Response sukses (Acceptance Criteria 2: membedakan hak akses role Penjual & Pembeli)
    sendResponse('OK', 200, 'Login berhasil', [
        'id_pengguna' => (int)$user['id_pengguna'],
        'nama'        => $user['nama'],
        'no_whatsapp' => $user['no_whatsapp'],
        'peran'       => $user['peran']
    ]);

} catch (Exception $e) {
    sendResponse('error', 500, 'Terjadi kesalahan pada server: ' . $e->getMessage(), null);
}
