<?php
/**
 * Endpoint: Daftar pesanan masuk
 * Method: GET
 * URL: /app/v1/pesanan/list
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan GET', null);
}

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

requireRole('Penjual');

try {
    $stmt = $pdo->query(
        'SELECT p.id_pesanan, p.waktu_pesan, u.nama AS nama_pemesan,
                u.no_whatsapp, p.kurir, p.metode_pembayaran,
                p.status_pembayaran, p.status_pesanan, p.total_tagihan
         FROM pesanan p
         INNER JOIN pengguna u ON u.id_pengguna = p.id_pengguna
         ORDER BY p.waktu_pesan DESC'
    );

    $pesanan = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($pesanan as &$item) {
        $item['id_pesanan'] = (int) $item['id_pesanan'];
        $item['total_tagihan'] = (int) $item['total_tagihan'];
    }
    unset($item);

    sendResponse('OK', 200, 'Daftar pesanan masuk berhasil diambil', $pesanan);
} catch (PDOException $e) {
    error_log('Gagal mengambil daftar pesanan masuk: ' . $e->getMessage());
    sendResponse('error', 500, 'Terjadi kesalahan saat mengambil daftar pesanan', null);
}
