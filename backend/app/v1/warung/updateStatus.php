<?php
/**
 * Endpoint: Ubah Status Buka/Tutup Warung
 * Method: POST
 * URL: /app/v1/warung/update_status
 * Akses: Khusus Penjual (wajib sesi login aktif)
 *
 * Body JSON: { "status_buka": true | false }
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../helpers/warung.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan POST', null);
}

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Khusus Penjual (401 kalau belum login, 403 kalau bukan Penjual)
requireRole('Penjual');

$input = getJsonInput();

if (!array_key_exists('status_buka', $input) || $input['status_buka'] === null) {
    sendResponse('error', 400, 'Parameter status_buka wajib diisi', null);
}
if (!is_bool($input['status_buka'])) {
    sendResponse('error', 400, 'Parameter status_buka harus bernilai true atau false', null);
}

$statusBuka = $input['status_buka'];

try {
    $row = getPengaturanWarung($pdo);
    if ($row === null) {
        sendResponse('error', 404, 'Pengaturan warung belum tersedia', null);
    }

    // rowCount() tidak dipakai karena bernilai 0 kalau status tidak berubah
    $stmt = $pdo->prepare(
        'UPDATE pengaturan_warung
         SET status_buka = :status_buka
         WHERE id_pengaturan_warung = :id'
    );
    $stmt->execute([
        ':status_buka' => $statusBuka ? 1 : 0,
        ':id'          => (int) $row['id_pengaturan_warung'],
    ]);
} catch (PDOException $e) {
    error_log('Gagal mengubah status warung: ' . $e->getMessage());
    sendResponse('error', 500, 'Terjadi kesalahan saat mengubah status warung', null);
}

sendResponse(
    'OK',
    200,
    $statusBuka ? 'Warung berhasil dibuka' : 'Warung berhasil ditutup',
    ['status_buka' => $statusBuka]
);