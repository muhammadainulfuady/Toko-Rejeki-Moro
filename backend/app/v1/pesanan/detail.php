<?php
/**
 * Endpoint: Detail pesanan
 * Method: GET
 * URL: /app/v1/pesanan/detail?id_pesanan=1
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan GET', null);
}

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

if (!isset($_SESSION['user'])) {
    sendResponse('error', 401, 'Anda belum login. Akses ditolak.', null);
}

$idPesanan = filter_var($_GET['id_pesanan'] ?? null, FILTER_VALIDATE_INT);
if ($idPesanan === false || $idPesanan === null || $idPesanan < 1) {
    sendResponse('error', 400, 'Parameter id_pesanan harus berupa bilangan bulat positif', null);
}

try {
    $stmtPesanan = $pdo->prepare(
        'SELECT p.*, u.nama AS nama_pemesan, u.no_whatsapp
         FROM pesanan p
         INNER JOIN pengguna u ON u.id_pengguna = p.id_pengguna
         WHERE p.id_pesanan = :id_pesanan'
    );
    $stmtPesanan->execute([':id_pesanan' => $idPesanan]);
    $pesanan = $stmtPesanan->fetch(PDO::FETCH_ASSOC);

    if (!$pesanan) {
        sendResponse('error', 404, 'Pesanan tidak ditemukan', null);
    }

    if (
        ($_SESSION['user']['peran'] ?? null) === 'Pembeli'
        && (int) $pesanan['id_pengguna'] !== (int) ($_SESSION['user']['id_pengguna'] ?? 0)
    ) {
        sendResponse('error', 403, 'Akses ditolak', null);
    }

    $stmtItem = $pdo->prepare(
        'SELECT dp.id_detail_pesanan, dp.id_barang, dp.jumlah_beli, dp.harga_satuan,
                (dp.jumlah_beli * dp.harga_satuan) AS subtotal,
                b.nama_barang, b.foto_barang
         FROM detail_pesanan dp
         INNER JOIN barang b ON b.id_barang = dp.id_barang
         WHERE dp.id_pesanan = :id_pesanan'
    );
    $stmtItem->execute([':id_pesanan' => $idPesanan]);
    $items = $stmtItem->fetchAll(PDO::FETCH_ASSOC);

    $pesanan['id_pesanan'] = (int) $pesanan['id_pesanan'];
    $pesanan['id_pengguna'] = (int) $pesanan['id_pengguna'];
    $pesanan['lokasi_tujuan_id'] = (int) $pesanan['lokasi_tujuan_id'];
    $pesanan['ongkos_kirim'] = (int) $pesanan['ongkos_kirim'];
    $pesanan['total_tagihan'] = (int) $pesanan['total_tagihan'];
    $pesanan['alamat'] = $pesanan['alamat_pengiriman'] ?? '';
    $pesanan['catatan'] = $pesanan['catatan_pesanan'] ?? '';
    foreach ($items as &$item) {
        $item['id_detail_pesanan'] = (int) $item['id_detail_pesanan'];
        $item['id_barang'] = (int) $item['id_barang'];
        $item['jumlah_beli'] = (int) $item['jumlah_beli'];
        $item['harga_satuan'] = (int) $item['harga_satuan'];
        $item['subtotal'] = (int) $item['subtotal'];
    }
    unset($item);
    $pesanan['items'] = $items;

    sendResponse('OK', 200, 'Detail pesanan berhasil diambil', $pesanan);
} catch (PDOException $e) {
    error_log('Gagal mengambil detail pesanan: ' . $e->getMessage());
    sendResponse('error', 500, 'Terjadi kesalahan saat mengambil detail pesanan', null);
}
