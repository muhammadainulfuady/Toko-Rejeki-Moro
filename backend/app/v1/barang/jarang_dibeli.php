<?php
/**
 * Endpoint: Daftar barang paling jarang dibeli (PPL-20)
 * Method: GET
 * URL: /app/v1/barang/jarang-dibeli?limit=5
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan GET', null);
}

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

if (empty($_SESSION['user'])) {
    sendResponse('error', 401, 'Belum login, silakan login terlebih dahulu', null);
}

if (($_SESSION['user']['peran'] ?? null) !== 'Penjual') {
    sendResponse('error', 403, 'Akses ditolak. Fitur evaluasi stok ini khusus untuk Penjual', null);
}

// Ambil parameter limit (default 5 sesuai Acceptance Criteria PPL-20)
$limit = filter_var($_GET['limit'] ?? 5, FILTER_VALIDATE_INT);
if ($limit === false || $limit < 1) {
    $limit = 5;
}

try {
    /**
     * Mengambil produk aktif yang diurutkan dari total penjualan terendah.
     * Menggunakan LEFT JOIN agar produk yang belum pernah terjual (total_terjual = 0)
     * tetap muncul di daftar evaluasi.
     * Pesanan berstatus 'Dibatalkan' diabaikan dari perhitungan penjualan.
     */
    $sql = "
        SELECT 
            b.id_barang,
            b.nama_barang,
            b.id_kategori,
            k.nama_kategori,
            b.harga AS harga_jual,
            b.stok,
            b.foto_barang,
            COALESCE(SUM(CASE WHEN p.id_pesanan IS NOT NULL THEN dp.jumlah_beli ELSE 0 END), 0) AS total_terjual,
            COALESCE(SUM(CASE WHEN p.id_pesanan IS NOT NULL THEN dp.jumlah_beli * dp.harga_satuan ELSE 0 END), 0) AS total_pendapatan,
            MAX(p.waktu_pesan) AS terakhir_terjual
        FROM barang b
        INNER JOIN kategori k ON k.id_kategori = b.id_kategori
        LEFT JOIN detail_pesanan dp ON dp.id_barang = b.id_barang
        LEFT JOIN pesanan p ON p.id_pesanan = dp.id_pesanan AND p.status_pesanan != 'Dibatalkan'
        WHERE b.status_aktif = 1
        GROUP BY b.id_barang, b.nama_barang, b.id_kategori, k.nama_kategori, b.harga, b.stok, b.foto_barang
        ORDER BY total_terjual ASC, b.stok DESC, b.nama_barang ASC
        LIMIT :limit
    ";

    $stmt = $pdo->prepare($sql);
    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
    $stmt->execute();
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Format tipe data agar sesuai kontrak API
    foreach ($items as &$item) {
        $item['id_barang'] = (int) $item['id_barang'];
        $item['id_kategori'] = (int) $item['id_kategori'];
        $item['harga_jual'] = (int) $item['harga_jual'];
        $item['stok'] = (int) $item['stok'];
        $item['total_terjual'] = (int) $item['total_terjual'];
        $item['total_pendapatan'] = (int) $item['total_pendapatan'];
        $item['terakhir_terjual'] = $item['terakhir_terjual'] ?: null;
    }
    unset($item);

    sendResponse('OK', 200, 'Daftar barang paling jarang dibeli berhasil diambil', $items);
} catch (PDOException $e) {
    error_log('Gagal mengambil daftar barang jarang dibeli: ' . $e->getMessage());
    sendResponse('error', 500, 'Terjadi kesalahan saat mengambil data evaluasi barang', null);
}
