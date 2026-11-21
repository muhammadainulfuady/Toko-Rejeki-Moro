<?php
/**
 * Endpoint: Perbarui nomor WhatsApp warung
 * Method: PUT
 * URL: /app/v1/warung/update_whatsapp
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan PUT', null);
}

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

requireRole('Penjual');

$input = getJsonInput();
$nomorWhatsapp = $input['no_whatsapp_warung'] ?? null;
if (!is_string($nomorWhatsapp)) {
    sendResponse('error', 400, 'no_whatsapp_warung wajib diisi sebagai teks', null);
}

$nomorWhatsapp = preg_replace('/\D+/', '', $nomorWhatsapp);
if (strlen($nomorWhatsapp) < 10 || strlen($nomorWhatsapp) > 15) {
    sendResponse('error', 400, 'Nomor WhatsApp harus terdiri dari 10 sampai 15 digit', null);
}

$nomorFormatted = $nomorWhatsapp;
if (strpos($nomorFormatted, '0') === 0) {
    $nomorFormatted = '62' . substr($nomorFormatted, 1);
}
$templatePesan = 'Halo Admin Toko Rejeki Moro, saya ingin bertanya mengenai produk/pesanan di web.';
$waUrl = 'https://wa.me/' . $nomorFormatted . '?text=' . rawurlencode($templatePesan);

try {
    $stmtPengaturan = $pdo->query(
        'SELECT id_pengaturan_warung
         FROM pengaturan_warung
         LIMIT 1'
    );
    $pengaturanWarung = $stmtPengaturan->fetch(PDO::FETCH_ASSOC);

    if (!$pengaturanWarung) {
        sendResponse('error', 404, 'Pengaturan warung tidak ditemukan', null);
    }

    $stmtUpdate = $pdo->prepare(
        'UPDATE pengaturan_warung
         SET no_whatsapp_warung = :no_whatsapp_warung
         WHERE id_pengaturan_warung = :id_pengaturan_warung'
    );
    $stmtUpdate->execute([
        ':no_whatsapp_warung' => $nomorWhatsapp,
        ':id_pengaturan_warung' => $pengaturanWarung['id_pengaturan_warung'],
    ]);

    sendResponse('OK', 200, 'Nomor WhatsApp warung berhasil diperbarui', [
        'no_whatsapp_warung' => $nomorWhatsapp,
        'no_whatsapp_formatted' => $nomorFormatted,
        'wa_url' => $waUrl,
    ]);
} catch (PDOException $e) {
    error_log('Gagal memperbarui nomor WhatsApp warung: ' . $e->getMessage());
    sendResponse('error', 500, 'Terjadi kesalahan saat memperbarui nomor WhatsApp warung', null);
}
