<?php
/**
 * Endpoint: Tetapkan jumlah barang dalam keranjang Pembeli
 * Method: PUT
 * URL: /app/v1/keranjang/ubah
 */

require_once __DIR__ . '/../../../helpers/response.php';

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan PUT', null);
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

$input = getJsonInput();
$rawIdBarang = $input['id_barang'] ?? null;
$rawJumlah = $input['jumlah'] ?? null;
$idBarang = filter_var($rawIdBarang, FILTER_VALIDATE_INT);
$jumlah = filter_var($rawJumlah, FILTER_VALIDATE_INT);

// Tolak nilai non-integer, termasuk boolean dan bilangan desimal.
if (is_bool($rawIdBarang) || is_float($rawIdBarang) || $idBarang === false || $idBarang === null || $idBarang < 1) {
    sendResponse('error', 400, 'ID barang wajib berupa bilangan bulat positif', null);
}
if (is_bool($rawJumlah) || is_float($rawJumlah) || $jumlah === false || $jumlah === null || $jumlah < 1) {
    sendResponse('error', 400, 'Jumlah wajib berupa bilangan bulat minimal 1', null);
}

require_once __DIR__ . '/../../../config/database.php';

try {
    $pdo->beginTransaction();

    // Kunci barang sebelum memeriksa stok dan kuantitas keranjang.
    $stmt = $pdo->prepare(
        'SELECT id_barang, stok, status_aktif
         FROM barang
         WHERE id_barang = :id_barang
         FOR UPDATE'
    );
    $stmt->execute([':id_barang' => $idBarang]);
    $barang = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$barang) {
        $pdo->rollBack();
        sendResponse('error', 404, 'Barang tidak ditemukan', null);
    }

    // Batasi pencarian dan perubahan pada baris milik pengguna dari sesi.
    $stmt = $pdo->prepare(
        'SELECT jumlah
         FROM keranjang
         WHERE id_pengguna = :id_pengguna AND id_barang = :id_barang
         FOR UPDATE'
    );
    $stmt->execute([
        ':id_pengguna' => $idPengguna,
        ':id_barang' => $idBarang,
    ]);
    $current = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$current) {
        $pdo->rollBack();
        sendResponse('error', 404, 'Barang tidak ditemukan di keranjang', null);
    }

    $jumlahSekarang = (int) $current['jumlah'];
    $naikJumlah = $jumlah > $jumlahSekarang;

    // Pengurangan tetap diizinkan untuk barang nonaktif atau stok yang turun.
    if ($naikJumlah && (int) $barang['status_aktif'] !== 1) {
        $pdo->rollBack();
        sendResponse('error', 404, 'Barang tidak aktif dan jumlah tidak dapat ditambah', null);
    }
    if ($naikJumlah && $jumlah > (int) $barang['stok']) {
        $pdo->rollBack();
        sendResponse('error', 400, 'Jumlah barang melebihi sisa stok', null);
    }

    $stmt = $pdo->prepare(
        'UPDATE keranjang
         SET jumlah = :jumlah
         WHERE id_pengguna = :id_pengguna AND id_barang = :id_barang'
    );
    $stmt->execute([
        ':jumlah' => $jumlah,
        ':id_pengguna' => $idPengguna,
        ':id_barang' => $idBarang,
    ]);
    $pdo->commit();

    sendResponse('OK', 200, 'Jumlah barang di keranjang berhasil diubah', [
        'id_barang' => $idBarang,
        'jumlah' => $jumlah,
    ]);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Gagal mengubah jumlah barang di keranjang: ' . $e->getMessage());
    sendResponse('error', 500, 'Terjadi kesalahan saat mengubah jumlah barang di keranjang', null);
}
