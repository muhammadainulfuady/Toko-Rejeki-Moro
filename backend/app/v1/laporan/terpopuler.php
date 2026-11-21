<?php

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
    // Hanya pesanan 'Sudah Selesai' yang dihitung. Pesanan batal atau belum selesai diabaikan.
    // Barang yang sudah dihapus dari katalog (status_aktif = 0) tidak ditampilkan.
    $stmt = $pdo->query(
        "SELECT b.id_barang, b.nama_barang, b.foto_barang, b.stok,
                SUM(dp.jumlah_beli) AS total_terjual
         FROM detail_pesanan dp
         INNER JOIN pesanan p ON p.id_pesanan = dp.id_pesanan
         INNER JOIN barang b ON b.id_barang = dp.id_barang
         WHERE p.status_pesanan = 'Sudah Selesai'
           AND b.status_aktif = 1
         GROUP BY b.id_barang, b.nama_barang, b.foto_barang, b.stok
         ORDER BY total_terjual DESC, b.nama_barang ASC
         LIMIT 5"
    );
    $barang = $stmt->fetchAll(PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    error_log('Gagal mengambil barang terpopuler: ' . $e->getMessage());
    sendResponse('error', 500, 'Terjadi kesalahan saat mengambil barang terpopuler', null);
}

// Ubah tipe data dan tambahkan nomor peringkat
$hasil = [];
foreach ($barang as $index => $item) {
    $hasil[] = [
        'peringkat'     => $index + 1,
        'id_barang'     => (int) $item['id_barang'],
        'nama_barang'   => $item['nama_barang'],
        'foto_barang'   => $item['foto_barang'],
        'stok'          => (int) $item['stok'],
        'total_terjual' => (int) $item['total_terjual'],
    ];
}

sendResponse('OK', 200, 'Daftar barang terpopuler berhasil diambil', $hasil);