<?php
/**
 * Endpoint: Tambah Barang Baru (PPL-02)
 * Method: POST (multipart/form-data)
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../config/database.php';

requireRole('Penjual');

// 1. Pastikan method adalah POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan POST', null);
}

// 2. Ambil input menggunakan helper baru kita
$input = getMultipartInput();

// 3. Ambil data teks dari $input
$namaBarang = trim($input['nama_barang'] ?? '');
$idKategori = isset($input['id_kategori']) ? (int)$input['id_kategori'] : 0;
$harga      = isset($input['harga']) ? (int)$input['harga'] : -1;
$stok       = isset($input['stok']) ? (int)$input['stok'] : -1;
$deskripsi  = trim($input['deskripsi'] ?? '');
$beratGram  = isset($input['berat_gram']) && $input['berat_gram'] !== '' ? (int)$input['berat_gram'] : 100;

// 4. Validasi input wajib
if (empty($namaBarang) || $idKategori <= 0 || $harga < 0 || $stok < 0) {
    sendResponse('error', 400, 'Nama barang, kategori, harga, dan stok awal wajib diisi dengan benar', null);
}

// 5. Ambil data file foto dari $input['foto_barang']
$fileFoto = $input['foto_barang'] ?? null;

if (!$fileFoto || $fileFoto['error'] !== UPLOAD_ERR_OK) {
    sendResponse('error', 400, 'Foto barang wajib diunggah', null);
}

// --- LANJUTKAN PROSES UPLOAD & DATABASE SEPERTI BIASA ---
$fileTmpPath = $fileFoto['tmp_name'];
$fileName    = $fileFoto['name'];
$fileSize    = $fileFoto['size'];
$fileExt     = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));

$allowedExts = ['jpg', 'jpeg', 'png', 'webp'];
if (!in_array($fileExt, $allowedExts)) {
    sendResponse('error', 400, 'Format foto tidak valid. Gunakan JPG, JPEG, PNG, atau WEBP', null);
}

// Batas ukuran maksimal 2MB (2 * 1024 * 1024 bytes)
if ($fileSize > 2 * 1024 * 1024) {
    sendResponse('error', 400, 'Ukuran foto maksimal 2MB', null);
}

$uploadDir = __DIR__ . '/../../../uploads/barang/';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

$newFileName = 'barang_' . time() . '_' . uniqid() . '.' . $fileExt;
$destPath    = $uploadDir . $newFileName;

if (!move_uploaded_file($fileTmpPath, $destPath)) {
    sendResponse('error', 500, 'Gagal menyimpan file foto ke server', null);
}

$fotoPathDb = '/uploads/barang/' . $newFileName;

try {
    $stmtInsert = $pdo->prepare("
        INSERT INTO barang (
            id_kategori, nama_barang, deskripsi, harga, stok, berat_gram, foto_barang, status_aktif
        ) VALUES (
            :id_kategori, :nama_barang, :deskripsi, :harga, :stok, :berat_gram, :foto_barang, 1
        )
    ");

    $stmtInsert->execute([
        ':id_kategori' => $idKategori,
        ':nama_barang' => $namaBarang,
        ':deskripsi'   => $deskripsi !== '' ? $deskripsi : null,
        ':harga'       => $harga,
        ':stok'        => $stok,
        ':berat_gram'  => $beratGram,
        ':foto_barang' => $fotoPathDb
    ]);

    sendResponse('OK', 201, 'Barang berhasil ditambahkan', [
        'id_barang'   => (int)$pdo->lastInsertId(),
        'nama_barang' => $namaBarang,
        'foto_barang' => $fotoPathDb
    ]);

} catch (Exception $e) {
    if (file_exists($destPath)) unlink($destPath);
    sendResponse('error', 500, 'Terjadi kesalahan pada server: ' . $e->getMessage(), null);
}