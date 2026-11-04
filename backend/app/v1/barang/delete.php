<?php
/**
 * Endpoint: Hapus barang secara lunak
 * Method: DELETE
 * URL: /app/v1/barang/hapus
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan DELETE', null);
}

// Endpoint penghapusan hanya boleh digunakan oleh Penjual yang memiliki sesi aktif.
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
if (empty($_SESSION['user'])) {
    sendResponse('error', 401, 'Belum login, silakan login terlebih dahulu', null);
}
if (($_SESSION['user']['peran'] ?? null) !== 'Penjual') {
    sendResponse('error', 403, 'Hanya Penjual yang dapat menghapus barang', null);
}

$input = getJsonInput();
$idBarang = filter_var($input['id_barang'] ?? null, FILTER_VALIDATE_INT);
if (!$idBarang || $idBarang < 1) {
    sendResponse('error', 400, 'ID barang wajib berupa bilangan positif', null);
}

try {
    // Soft-delete menjaga relasi transaksi historis yang mengacu ke barang ini.
    $stmt = $pdo->prepare(
        'UPDATE barang SET status_aktif = 0
         WHERE id_barang = :id_barang AND status_aktif = 1'
    );
    $stmt->execute([':id_barang' => $idBarang]);
    if ($stmt->rowCount() === 0) {
        sendResponse('error', 404, 'Barang aktif tidak ditemukan', null);
    }

    sendResponse('OK', 200, 'Barang berhasil dihapus dari katalog', [
        'id_barang' => $idBarang,
        'status_aktif' => false,
    ]);
} catch (PDOException $e) {
    error_log('Gagal menghapus barang: ' . $e->getMessage());
    sendResponse('error', 500, 'Terjadi kesalahan saat menghapus barang', null);
}
