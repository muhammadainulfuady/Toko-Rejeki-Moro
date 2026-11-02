<?php
/**
 * Endpoint: Ubah barang
 * Method: PUT
 * URL: /app/v1/barang/ubah
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../config/database.php';

const MAX_PRODUCT_PHOTO_BYTES = 5 * 1024 * 1024;

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan PUT', null);
}

// Endpoint perubahan data hanya boleh digunakan oleh Penjual yang memiliki sesi aktif.
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
if (empty($_SESSION['user'])) {
    sendResponse('error', 401, 'Belum login, silakan login terlebih dahulu', null);
}
if (($_SESSION['user']['peran'] ?? null) !== 'Penjual') {
    sendResponse('error', 403, 'Hanya Penjual yang dapat mengubah barang', null);
}

/**
 * Baca field dan satu file dari multipart/form-data untuk request PUT.
 * PHP tidak mengisi $_POST/$_FILES untuk PUT pada banyak versi yang digunakan.
 */
function parsePutMultipart($contentType, $rawBody)
{
    if (!preg_match('/boundary=(?:"([^"]+)"|([^;]+))/i', $contentType, $matches)) {
        sendResponse('error', 400, 'Boundary multipart tidak valid', null);
    }

    $boundary = !empty($matches[1]) ? $matches[1] : trim($matches[2] ?? '');
    if ($boundary === '') {
        sendResponse('error', 400, 'Boundary multipart tidak valid', null);
    }
    $parts = explode('--' . $boundary, $rawBody);
    $fields = [];
    $photo = null;

    foreach ($parts as $part) {
        $part = ltrim($part, "\r\n");
        if ($part === '' || $part === '--' || substr($part, 0, 2) === '--') {
            continue;
        }

        $headerEnd = strpos($part, "\r\n\r\n");
        if ($headerEnd === false) {
            continue;
        }

        $headers = substr($part, 0, $headerEnd);
        $value = substr($part, $headerEnd + 4);
        if (substr($value, -2) === "\r\n") {
            $value = substr($value, 0, -2);
        }

        if (!preg_match('/Content-Disposition:\s*form-data;\s*name="([^"]+)"/i', $headers, $nameMatch)) {
            continue;
        }

        $fieldName = $nameMatch[1];
        if (preg_match('/;\s*filename="([^"]*)"/i', $headers, $fileMatch)) {
            if ($fileMatch[1] !== '') {
                if ($photo !== null) {
                    sendResponse('error', 400, 'Hanya satu foto barang yang boleh diunggah', null);
                }
                $photo = $value;
            }
        } else {
            $fields[$fieldName] = $value;
        }
    }

    return [$fields, $photo];
}

$contentType = $_SERVER['CONTENT_TYPE'] ?? '';
$photoBytes = null;
if (stripos($contentType, 'multipart/form-data') === 0) {
    $contentLength = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
    // Beri ruang kecil untuk boundary dan field teks di luar batas ukuran file.
    if ($contentLength > MAX_PRODUCT_PHOTO_BYTES + 65536) {
        sendResponse('error', 413, 'Ukuran request foto melebihi batas 5 MB', null);
    }

    // Batasi pembacaan body walaupun client tidak mengirim Content-Length.
    $rawBody = file_get_contents(
        'php://input',
        false,
        null,
        0,
        MAX_PRODUCT_PHOTO_BYTES + 65537
    );
    if ($rawBody === false) {
        sendResponse('error', 400, 'Body multipart tidak dapat dibaca', null);
    }
    if (strlen($rawBody) > MAX_PRODUCT_PHOTO_BYTES + 65536) {
        sendResponse('error', 413, 'Ukuran request foto melebihi batas 5 MB', null);
    }
    [$input, $photoBytes] = parsePutMultipart($contentType, $rawBody);
} elseif (stripos($contentType, 'application/json') === 0) {
    $input = getJsonInput();
} else {
    sendResponse('error', 415, 'Gunakan multipart/form-data atau application/json', null);
}

$idBarang = filter_var($input['id_barang'] ?? null, FILTER_VALIDATE_INT);
$namaBarang = trim((string) ($input['nama_barang'] ?? ''));
$idKategori = filter_var($input['id_kategori'] ?? null, FILTER_VALIDATE_INT);
$harga = filter_var($input['harga'] ?? null, FILTER_VALIDATE_INT);
$stok = filter_var($input['stok']??null, FILTER_VALIDATE_INT);

if (!$idBarang || $idBarang < 1 || !$idKategori || $idKategori < 1 || $harga === false || $harga < 1 || $stok === false || $stok < 0) {
    sendResponse('error', 400, 'ID barang, ID kategori, dan harga harus berupa bilangan positif dan stok minimal 0', null);
}
if ($namaBarang === '' || !preg_match('/^.{1,150}$/us', $namaBarang)) {
    sendResponse('error', 400, 'Nama barang wajib diisi dan maksimal 150 karakter', null);
}

try {
    $stmt = $pdo->prepare(
        'SELECT id_barang, foto_barang FROM barang
         WHERE id_barang = :id_barang AND status_aktif = 1 LIMIT 1'
    );
    $stmt->execute([':id_barang' => $idBarang]);
    $current = $stmt->fetch();
    if (!$current) {
        sendResponse('error', 404, 'Barang aktif tidak ditemukan', null);
    }

    $stmt = $pdo->prepare('SELECT id_kategori FROM kategori WHERE id_kategori = :id_kategori LIMIT 1');
    $stmt->execute([':id_kategori' => $idKategori]);
    if (!$stmt->fetch()) {
        sendResponse('error', 400, 'Kategori tidak ditemukan', null);
    }

    $newPhotoPath = $current['foto_barang'];
    $newPhotoFile = null;
    if ($photoBytes !== null) {
        $photoSize = strlen($photoBytes);
        if ($photoSize < 1 || $photoSize > MAX_PRODUCT_PHOTO_BYTES) {
            sendResponse('error', 413, 'Foto wajib berukuran maksimal 5 MB', null);
        }

        // Periksa MIME berdasarkan isi file, bukan nama atau Content-Type dari client.
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mimeType = $finfo->buffer($photoBytes);
        $extensions = [
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp',
        ];
        $imageInfo = getimagesizefromstring($photoBytes);
        if (!isset($extensions[$mimeType]) || $imageInfo === false || $imageInfo['mime'] !== $mimeType) {
            sendResponse('error', 415, 'Foto harus berupa JPG, PNG, atau WEBP yang valid', null);
        }

        $uploadDirectory = __DIR__ . '/../../../uploads/barang';
        if (!is_dir($uploadDirectory) || !is_writable($uploadDirectory)) {
            error_log('Direktori upload barang tidak tersedia atau tidak dapat ditulis');
            sendResponse('error', 500, 'Direktori upload foto tidak tersedia', null);
        }

        $fileName = 'barang_' . $idBarang . '_' . bin2hex(random_bytes(8)) . '.' . $extensions[$mimeType];
        $newPhotoFile = $uploadDirectory . '/' . $fileName;
        $bytesWritten = file_put_contents($newPhotoFile, $photoBytes, LOCK_EX);
        if ($bytesWritten !== $photoSize) {
            if (is_file($newPhotoFile)) {
                unlink($newPhotoFile);
            }
            sendResponse('error', 500, 'Foto barang gagal disimpan', null);
        }
        $newPhotoPath = 'uploads/barang/' . $fileName;
    }

    try {
        $stmt = $pdo->prepare(
            'UPDATE barang
             SET nama_barang = :nama_barang, id_kategori = :id_kategori,
                 harga = :harga, stok = :stok, foto_barang = :foto_barang
             WHERE id_barang = :id_barang AND status_aktif = 1'
        );
        $stmt->execute([
            ':nama_barang' => $namaBarang,
            ':id_kategori' => $idKategori,
            ':harga' => $harga,
            ':stok' => $stok,
            ':foto_barang' => $newPhotoPath,
            ':id_barang' => $idBarang,
        ]);
    } catch (PDOException $e) {
        if ($newPhotoFile !== null && is_file($newPhotoFile)) {
            unlink($newPhotoFile);
        }
        throw $e;
    }

    $photoRemoved = true;
    $responseData = ['id_barang' => $idBarang];
    if ($newPhotoFile !== null) {
        // Hanya hapus file lama dari direktori upload barang, setelah DB menunjuk foto baru.
        $oldPhotoFile = __DIR__ . '/../../../uploads/barang/' . basename($current['foto_barang']);
        if (is_file($oldPhotoFile) && !unlink($oldPhotoFile)) {
            $photoRemoved = false;
            error_log('Foto lama barang gagal dihapus: ' . $oldPhotoFile);
        }
        $responseData['foto_lama_dihapus'] = $photoRemoved;
    }

    sendResponse('OK', 200, $photoRemoved
        ? 'Barang berhasil diperbarui'
        : 'Barang diperbarui, tetapi foto lama gagal dihapus', $responseData);
} catch (PDOException $e) {
    error_log('Gagal memperbarui barang: ' . $e->getMessage());
    sendResponse('error', 500, 'Terjadi kesalahan saat memperbarui barang', null);
}
