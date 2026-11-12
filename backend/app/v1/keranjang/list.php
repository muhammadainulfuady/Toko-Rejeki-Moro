<?php
/**
 * Endpoint: Daftar keranjang Pembeli beserta subtotal
 * Method: GET
 * URL: /app/v1/keranjang/daftar
 */

require_once __DIR__ . '/../../../helpers/response.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan GET', null);
}

// Inisialisasi session PHP jika belum aktif
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Proteksi hak akses khusus Pembeli (Penjual ditolak)
requireRole('Pembeli');
$idPengguna = filter_var($_SESSION['user']['id_pengguna'] ?? null, FILTER_VALIDATE_INT);
if ($idPengguna === false || $idPengguna === null || $idPengguna < 1) {
    sendResponse('error', 401, 'Sesi pengguna tidak valid, silakan login kembali', null);
}

require_once __DIR__ . '/../../../config/database.php';

try {
    // Harga, ketersediaan, dan subtotal selalu dibaca dari data barang terkini.
    $stmt = $pdo->prepare(
        'SELECT b.id_barang, b.nama_barang, b.harga, k.jumlah, b.stok, b.foto_barang, b.berat_gram,
                CASE WHEN b.status_aktif = 1 AND b.stok >= k.jumlah THEN 1 ELSE 0 END AS tersedia,
                b.harga * k.jumlah AS subtotal
         FROM keranjang k
         INNER JOIN barang b ON b.id_barang = k.id_barang
         WHERE k.id_pengguna = :id_pengguna
         ORDER BY b.nama_barang ASC'
    );
    $stmt->execute([':id_pengguna' => $idPengguna]);
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $totalSubtotal = 0;
    foreach ($items as &$item) {
        $item['id_barang'] = (int) $item['id_barang'];
        $item['harga'] = (int) $item['harga'];
        $item['jumlah'] = (int) $item['jumlah'];
        $item['stok'] = (int) $item['stok'];
        $item['berat_gram'] = (int) $item['berat_gram'];
        $item['tersedia'] = (bool) $item['tersedia'];
        $item['subtotal'] = (int) $item['subtotal'];
        $totalSubtotal += $item['subtotal'];
    }
    unset($item);

    sendResponse('OK', 200, 'Daftar keranjang berhasil diambil', [
        'items' => $items,
        'total_subtotal' => $totalSubtotal,
    ]);
} catch (PDOException $e) {
    error_log('Gagal mengambil daftar keranjang: ' . $e->getMessage());
    sendResponse('error', 500, 'Terjadi kesalahan saat mengambil daftar keranjang', null);
}
