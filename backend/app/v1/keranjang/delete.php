<?php
/**
 * Endpoint: Hapus barang dari keranjang Pembeli
 * Method: DELETE
 * URL: /app/v1/keranjang/hapus
 */

require_once __DIR__ . '/../../../helpers/response.php';

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan DELETE', null);
}

// Inisialisasi session PHP jika belum aktif
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Proteksi hak akses khusus Pembeli (Penjual ditolak)
requireRole('Pembeli');
$idPengguna = filter_var($_SESSION['user']['id_pengguna'] ?? null, FILTER_VALIDATE_INT);
if ($idPengguna === false || $idPengguna === null || $idPengguna < 1) {
    sendResponse('error', 401, 'Sesi pengguna tidak valid, silakan login kembali', null);
}

$input = getJsonInput();
$rawIdBarang = $input['id_barang'] ?? null;
$idBarang = filter_var($rawIdBarang, FILTER_VALIDATE_INT);
if (is_bool($rawIdBarang) || is_float($rawIdBarang) || $idBarang === false || $idBarang === null || $idBarang < 1) {
    sendResponse('error', 400, 'ID barang wajib berupa bilangan bulat positif', null);
}

require_once __DIR__ . '/../../../config/database.php';

try {
    // Pastikan barang ada sebelum menghapus baris keranjang milik sesi ini.
    $stmt = $pdo->prepare('SELECT id_barang FROM barang WHERE id_barang = :id_barang LIMIT 1');
    $stmt->execute([':id_barang' => $idBarang]);
    if (!$stmt->fetch(PDO::FETCH_ASSOC)) {
        sendResponse('error', 404, 'Barang tidak ditemukan', null);
    }

    $stmt = $pdo->prepare(
        'DELETE FROM keranjang
         WHERE id_pengguna = :id_pengguna AND id_barang = :id_barang'
    );
    $stmt->execute([
        ':id_pengguna' => $idPengguna,
        ':id_barang' => $idBarang,
    ]);
    if ($stmt->rowCount() === 0) {
        sendResponse('error', 404, 'Barang tidak ditemukan di keranjang', null);
    }

    sendResponse('OK', 200, 'Barang berhasil dihapus dari keranjang', [
        'id_barang' => $idBarang,
    ]);
} catch (PDOException $e) {
    error_log('Gagal menghapus barang dari keranjang: ' . $e->getMessage());
    sendResponse('error', 500, 'Terjadi kesalahan saat menghapus barang dari keranjang', null);
}
