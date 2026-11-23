<?php
/**
 * Endpoint: Riwayat pesanan pembeli
 * Method: GET
 * URL: /app/v1/pesanan/riwayat
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan GET', null);
}

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

requireRole('Pembeli');

$idPengguna = filter_var($_SESSION['user']['id_pengguna'] ?? null, FILTER_VALIDATE_INT);
if ($idPengguna === false || $idPengguna === null || $idPengguna < 1) {
    sendResponse('error', 401, 'Sesi pengguna tidak valid, silakan login kembali', null);
}

try {
    $stmt = $pdo->prepare(
        'SELECT p.id_pesanan, p.total_tagihan, p.metode_pembayaran,
                p.status_pembayaran, p.status_pesanan, p.waktu_pesan,
                p.kurir, p.ongkos_kirim, p.alamat_pengiriman,
                COALESCE(SUM(dp.jumlah_beli), 0) AS total_barang
         FROM pesanan p
         LEFT JOIN detail_pesanan dp ON dp.id_pesanan = p.id_pesanan
         WHERE p.id_pengguna = :id_pengguna
         GROUP BY p.id_pesanan, p.total_tagihan, p.metode_pembayaran,
                  p.status_pembayaran, p.status_pesanan, p.waktu_pesan,
                  p.kurir, p.ongkos_kirim, p.alamat_pengiriman
         ORDER BY p.waktu_pesan DESC'
    );
    $stmt->execute([':id_pengguna' => $idPengguna]);
    $pesanan = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($pesanan as &$item) {
        $item['id_pesanan'] = (int) $item['id_pesanan'];
        $item['total_tagihan'] = (int) $item['total_tagihan'];
        $item['ongkos_kirim'] = (int) $item['ongkos_kirim'];
        $item['total_barang'] = (int) $item['total_barang'];
    }
    unset($item);

    sendResponse('OK', 200, 'Riwayat pesanan berhasil diambil', $pesanan);
} catch (PDOException $e) {
    error_log('Gagal mengambil riwayat pesanan: ' . $e->getMessage());
    sendResponse('error', 500, 'Terjadi kesalahan saat mengambil riwayat pesanan', null);
}
