<?php
/**
 * Endpoint: Daftar barang aktif
 * Method: GET
 * URL: /app/v1/barang/daftar
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan GET', null);
}

try {
    // Katalog hanya menerima barang aktif dan menyertakan nama kategori.
    $stmt = $pdo->query(
        'SELECT b.id_barang, b.id_kategori, k.nama_kategori, b.nama_barang,
                b.harga, b.stok, b.berat_gram, b.foto_barang, b.status_aktif
         FROM barang b
         INNER JOIN kategori k ON k.id_kategori = b.id_kategori
         WHERE b.status_aktif = 1
         ORDER BY b.nama_barang ASC'
    );

    $items = $stmt->fetchAll();
    foreach ($items as &$item) {
        $item['id_barang'] = (int) $item['id_barang'];
        $item['id_kategori'] = (int) $item['id_kategori'];
        $item['harga'] = (int) $item['harga'];
        $item['stok'] = (int) $item['stok'];
        $item['berat_gram'] = (int) $item['berat_gram'];
        $item['status_aktif'] = (bool) $item['status_aktif'];
    }
    unset($item);

    sendResponse('OK', 200, 'Daftar barang aktif berhasil diambil', $items);
} catch (PDOException $e) {
    error_log('Gagal mengambil daftar barang aktif: ' . $e->getMessage());
    sendResponse('error', 500, 'Terjadi kesalahan saat mengambil daftar barang', null);
}
