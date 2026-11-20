<?php
/**
 * Endpoint: Tambah kuantitas barang ke keranjang Pembeli
 * Method: POST
 * URL: /app/v1/keranjang/tambah
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../helpers/warung.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan POST', null);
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
$rawJumlah = array_key_exists('jumlah', $input) ? $input['jumlah'] : 1;
$idBarang = filter_var($rawIdBarang, FILTER_VALIDATE_INT);
$jumlah = filter_var($rawJumlah, FILTER_VALIDATE_INT);

// Terima hanya bilangan bulat JSON atau string integer, tanpa boolean atau desimal.
if (is_bool($rawIdBarang) || is_float($rawIdBarang) || $idBarang === false || $idBarang === null || $idBarang < 1) {
    sendResponse('error', 400, 'ID barang wajib berupa bilangan bulat positif', null);
}
if (is_bool($rawJumlah) || is_float($rawJumlah) || $jumlah === false || $jumlah === null || $jumlah < 1) {
    sendResponse('error', 400, 'Jumlah wajib berupa bilangan bulat minimal 1', null);
}

require_once __DIR__ . '/../../../config/database.php';

try {

    requireWarungBuka($pdo, 'Warung sedang tutup. Barang belum dapat ditambahkan ke keranjang.');
    
    $pdo->beginTransaction();

    // Kunci baris barang agar penambahan bersamaan tidak melewati stok.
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
    if ((int) $barang['status_aktif'] !== 1) {
        $pdo->rollBack();
        sendResponse('error', 404, 'Barang tidak aktif dan tidak dapat ditambahkan', null);
    }

    // UNIQUE id_pengguna + id_barang menjamin satu baris untuk tiap barang per Pembeli.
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
    $jumlahAkhir = (int) ($current['jumlah'] ?? 0) + $jumlah;

    if ($jumlahAkhir > (int) $barang['stok']) {
        $pdo->rollBack();
        sendResponse('error', 400, 'Jumlah barang melebihi sisa stok', null);
    }

    if ($current) {
        $stmt = $pdo->prepare(
            'UPDATE keranjang
             SET jumlah = :jumlah
             WHERE id_pengguna = :id_pengguna AND id_barang = :id_barang'
        );
    } else {
        $stmt = $pdo->prepare(
            'INSERT INTO keranjang (id_pengguna, id_barang, jumlah)
             VALUES (:id_pengguna, :id_barang, :jumlah)'
        );
    }
    $stmt->execute([
        ':id_pengguna' => $idPengguna,
        ':id_barang' => $idBarang,
        ':jumlah' => $jumlahAkhir,
    ]);
    $pdo->commit();

    sendResponse('OK', 200, 'Barang berhasil ditambahkan ke keranjang', [
        'id_barang' => $idBarang,
        'jumlah' => $jumlahAkhir,
    ]);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Gagal menambahkan barang ke keranjang: ' . $e->getMessage());
    sendResponse('error', 500, 'Terjadi kesalahan saat menambahkan barang ke keranjang', null);
}
