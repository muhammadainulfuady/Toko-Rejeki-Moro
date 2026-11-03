<?php
/**
 * Endpoint: Ambil Daftar Barang Aktif (untuk Katalog Beranda & Admin)
 * Method: GET
 * URL: /app/v1/barang
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan GET', null);
}

try {
    // Ambil barang yang status_aktif = 1, gabungkan (JOIN) dengan tabel kategori
    // Urutkan dari id_barang terbaru (DESC) agar barang yang baru ditambah langsung muncul paling atas
    $sql = "
        SELECT 
            b.id_barang,
            b.id_kategori,
            k.nama_kategori,
            b.nama_barang,
            b.deskripsi,
            b.harga,
            b.stok,
            b.berat_gram,
            b.foto_barang,
            b.status_aktif
        FROM barang b
        INNER JOIN kategori k ON b.id_kategori = k.id_kategori
        WHERE b.status_aktif = 1
        ORDER BY b.id_barang DESC
    ";

    $stmt = $pdo->query($sql);
    $barangList = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Rapikan tipe data angka & boolean sebelum dikirim sebagai JSON
    foreach ($barangList as &$item) {
        $item['id_barang']    = (int)$item['id_barang'];
        $item['id_kategori']  = (int)$item['id_kategori'];
        $item['harga']        = (int)$item['harga'];
        $item['stok']         = (int)$item['stok'];
        $item['berat_gram']   = (int)$item['berat_gram'];
        $item['status_aktif'] = (bool)$item['status_aktif'];
    }

    sendResponse('OK', 200, 'Daftar barang berhasil diambil', $barangList);

} catch (Exception $e) {
    sendResponse('error', 500, 'Terjadi kesalahan pada server: ' . $e->getMessage(), null);
}