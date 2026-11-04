<?php
/**
 * Endpoint: Registrasi Pengguna Baru (PPL-01 / Issue #5)
 * Method: POST
 * URL: /app/v1/auth/register.php
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../config/database.php';

// Pastikan method adalah POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan POST', null);
}


// Jika session user sudah ada, tolak request login/register
if (isset($_SESSION['user'])) {
    sendResponse('error', 400, 'Anda sudah login. Silakan logout terlebih dahulu.', null);
}

// Ambil input JSON
$input = getJsonInput();

$nama       = trim($input['nama'] ?? '');
$noWhatsapp = trim($input['no_whatsapp'] ?? '');
$password   = trim($input['password'] ?? '');

// 1. Validasi input wajib diisi
if (empty($nama) || empty($noWhatsapp) || empty($password)) {
    sendResponse('error', 400, 'Nama, nomor WhatsApp, dan password wajib diisi', null);
}

// Validasi minimal panjang password
if (strlen($password) < 6) {
    sendResponse('error', 400, 'Password minimal harus 6 karakter', null);
}

try {
    // 2. Cek apakah nomor WhatsApp sudah terdaftar
    $stmtCheck = $pdo->prepare("SELECT id_pengguna FROM pengguna WHERE no_whatsapp = :no_whatsapp LIMIT 1");
    $stmtCheck->execute([':no_whatsapp' => $noWhatsapp]);
    
    if ($stmtCheck->fetch()) {
        sendResponse('error', 409, 'Nomor WhatsApp sudah terdaftar', null);
    }

    // 3. Hash password dengan bcrypt
    $hashedPassword = password_hash($password, PASSWORD_BCRYPT);
    $peranDefault   = 'Pembeli';

    // 4. Simpan pengguna baru ke database
    $stmtInsert = $pdo->prepare("
        INSERT INTO pengguna (nama, no_whatsapp, password, peran)
        VALUES (:nama, :no_whatsapp, :password, :peran)
    ");
    
    $stmtInsert->execute([
        ':nama'        => $nama,
        ':no_whatsapp' => $noWhatsapp,
        ':password'    => $hashedPassword,
        ':peran'       => $peranDefault
    ]);

    $newId = (int)$pdo->lastInsertId();

    // 5. Response sukses
    sendResponse('OK', 201, 'Registrasi berhasil, silakan login', [
        'id_pengguna' => $newId,
        'nama'        => $nama,
        'no_whatsapp' => $noWhatsapp,
        'peran'       => $peranDefault
    ]);

} catch (Exception $e) {
    sendResponse('error', 500, 'Terjadi kesalahan pada server: ' . $e->getMessage(), null);
}
