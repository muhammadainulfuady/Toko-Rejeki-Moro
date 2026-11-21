<?php
/**
 * Endpoint: Ambil Status & Pengaturan Warung
 * Method: GET
 * URL: /app/v1/warung/status
 * Akses: Publik (Pembeli & Penjual)
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../helpers/warung.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan GET', null);
}

try {
    $row = getPengaturanWarung($pdo);
} catch (PDOException $e) {
    error_log('Gagal mengambil status warung: ' . $e->getMessage());
    sendResponse('error', 500, 'Terjadi kesalahan saat mengambil status warung', null);
}

if ($row === null) {
    sendResponse('error', 404, 'Pengaturan warung belum tersedia', null);
}

// Data dari MySQL berupa angka/string, jadi diubah dulu supaya tipe di JSON benar
sendResponse('OK', 200, 'Status warung berhasil diambil', [
    'id_pengaturan_warung' => (int) $row['id_pengaturan_warung'],
    'status_buka'          => (int) $row['status_buka'] === 1,
    'no_whatsapp_warung'   => $row['no_whatsapp_warung'],
    'lokasi_asal_id'       => (int) $row['lokasi_asal_id'],
    'lokasi_asal_nama'     => $row['lokasi_asal_nama'],
]);