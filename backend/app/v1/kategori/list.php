<?php
/**
 * Endpoint: Daftar kategori barang
 * Method: GET
 * URL: /app/v1/kategori/daftar
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan GET', null);
}

try {
    $stmt = $pdo->query(
        'SELECT id_kategori, nama_kategori FROM kategori ORDER BY nama_kategori ASC'
    );
    $categories = $stmt->fetchAll();
    foreach ($categories as &$category) {
        $category['id_kategori'] = (int) $category['id_kategori'];
    }
    unset($category);

    sendResponse('OK', 200, 'Daftar kategori berhasil diambil', $categories);
} catch (PDOException $e) {
    error_log('Gagal mengambil daftar kategori: ' . $e->getMessage());
    sendResponse('error', 500, 'Terjadi kesalahan saat mengambil daftar kategori', null);
}
