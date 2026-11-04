<?php
/**
 * Endpoint: Ambil Daftar Kategori
 * Method: GET
 * URL: /app/v1/kategori
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan GET', null);
}

try {
    $stmt = $pdo->query("
        SELECT id_kategori, nama_kategori
        FROM kategori
        ORDER BY id_kategori ASC
    ");
    $kategoriList = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($kategoriList as &$kategori) {
        $kategori['id_kategori'] = (int) $kategori['id_kategori'];
    }
    unset($kategori);

    sendResponse('OK', 200, 'Daftar kategori berhasil diambil', $kategoriList);
} catch (Exception $e) {
    sendResponse('error', 500, 'Terjadi kesalahan pada server: ' . $e->getMessage(), null);
}
