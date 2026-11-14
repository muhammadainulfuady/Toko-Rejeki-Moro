<?php
/**
 * Endpoint: Update status pesanan oleh penjual
 * Method: POST
 * URL: /app/v1/pesanan/update_status
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan POST', null);
}

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

requireRole('Penjual');

$input = getJsonInput();
$idPesanan = filter_var($input['id_pesanan'] ?? null, FILTER_VALIDATE_INT);
$statusPesanan = $input['status_pesanan'] ?? null;
$statusYangDiizinkan = [
    'Masuk Antrean',
    'Sedang Diproses',
    'Sudah Selesai',
    'Dibatalkan',
];

if ($idPesanan === false || $idPesanan === null || $idPesanan < 1) {
    sendResponse('error', 400, 'id_pesanan harus berupa bilangan bulat positif', null);
}

if (!is_string($statusPesanan) || !in_array($statusPesanan, $statusYangDiizinkan, true)) {
    sendResponse('error', 400, 'Nilai status_pesanan tidak valid', null);
}

try {
    $pdo->beginTransaction();

    $stmtStatusSaatIni = $pdo->prepare(
        'SELECT status_pesanan
         FROM pesanan
         WHERE id_pesanan = :id_pesanan
         FOR UPDATE'
    );
    $stmtStatusSaatIni->execute([':id_pesanan' => $idPesanan]);
    $statusSaatIni = $stmtStatusSaatIni->fetchColumn();

    if ($statusSaatIni === false) {
        $pdo->rollBack();
        sendResponse('error', 404, 'Pesanan tidak ditemukan', null);
    }

    $stmtUpdate = $pdo->prepare(
        'UPDATE pesanan
         SET status_pesanan = :status_pesanan
         WHERE id_pesanan = :id_pesanan'
    );
    $stmtUpdate->execute([
        ':status_pesanan' => $statusPesanan,
        ':id_pesanan' => $idPesanan,
    ]);

    if ($statusPesanan === 'Dibatalkan' && $statusSaatIni !== 'Dibatalkan') {
        $stmtDetail = $pdo->prepare(
            'SELECT id_barang, jumlah_beli
             FROM detail_pesanan
             WHERE id_pesanan = :id_pesanan'
        );
        $stmtDetail->execute([':id_pesanan' => $idPesanan]);
        $detailPesanan = $stmtDetail->fetchAll(PDO::FETCH_ASSOC);

        $stmtRestock = $pdo->prepare(
            'UPDATE barang
             SET stok = stok + :jumlah_beli
             WHERE id_barang = :id_barang'
        );

        foreach ($detailPesanan as $item) {
            $stmtRestock->execute([
                ':jumlah_beli' => (int) $item['jumlah_beli'],
                ':id_barang' => (int) $item['id_barang'],
            ]);
        }
    }

    $pdo->commit();

    sendResponse('OK', 200, 'Status pesanan berhasil diperbarui', [
        'id_pesanan' => $idPesanan,
        'status_pesanan' => $statusPesanan,
    ]);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Gagal memperbarui status pesanan: ' . $e->getMessage());
    sendResponse('error', 500, 'Terjadi kesalahan saat memperbarui status pesanan', null);
}
