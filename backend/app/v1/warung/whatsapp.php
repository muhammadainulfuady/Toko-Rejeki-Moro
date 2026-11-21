<?php
/**
 * Endpoint: Ambil tautan WhatsApp warung
 * Method: GET
 * URL: /app/v1/warung/whatsapp
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan GET', null);
}

$templatePesan = 'Halo Admin Toko Rejeki Moro, saya ingin bertanya mengenai produk/pesanan di web.';
$pesan = $_GET['pesan'] ?? $templatePesan;
if (!is_string($pesan)) {
    sendResponse('error', 400, 'Parameter pesan harus berupa teks', null);
}

try {
    $stmt = $pdo->query(
        'SELECT no_whatsapp_warung, status_buka
         FROM pengaturan_warung
         LIMIT 1'
    );
    $pengaturanWarung = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$pengaturanWarung || trim((string) $pengaturanWarung['no_whatsapp_warung']) === '') {
        sendResponse('error', 404, 'Nomor WhatsApp warung belum tersedia', null);
    }

    $nomorWhatsapp = (string) $pengaturanWarung['no_whatsapp_warung'];
    $nomorFormatted = preg_replace('/\D+/', '', $nomorWhatsapp);
    if ($nomorFormatted === '') {
        sendResponse('error', 404, 'Nomor WhatsApp warung belum tersedia', null);
    }

    if (strpos($nomorFormatted, '0') === 0) {
        $nomorFormatted = '62' . substr($nomorFormatted, 1);
    }

    sendResponse('OK', 200, 'Tautan WhatsApp warung berhasil diambil', [
        'no_whatsapp_warung' => $nomorWhatsapp,
        'no_whatsapp_formatted' => $nomorFormatted,
        'status_buka' => filter_var($pengaturanWarung['status_buka'], FILTER_VALIDATE_BOOLEAN),
        'template_pesan' => $pesan,
        'wa_url' => 'https://wa.me/' . $nomorFormatted . '?text=' . rawurlencode($pesan),
    ]);
} catch (PDOException $e) {
    error_log('Gagal mengambil tautan WhatsApp warung: ' . $e->getMessage());
    sendResponse('error', 500, 'Terjadi kesalahan saat mengambil data WhatsApp warung', null);
}
