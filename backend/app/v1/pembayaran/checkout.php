<?php
/**
 * Endpoint: Inisiasi pembayaran pesanan
 * Method: POST
 * URL: /app/v1/pembayaran/checkout
 */

require_once __DIR__ . '/../../../helpers/response.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan POST', null);
}

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

require_once __DIR__ . '/../../../config/database.php';
requireRole('Pembeli');

$idPengguna = filter_var($_SESSION['user']['id_pengguna'] ?? null, FILTER_VALIDATE_INT);
if ($idPengguna === false || $idPengguna === null || $idPengguna < 1) {
    sendResponse('error', 401, 'Sesi pengguna tidak valid, silakan login kembali', null);
}

$input = getJsonInput();
$idPesanan = filter_var($input['id_pesanan'] ?? null, FILTER_VALIDATE_INT);
$totalTagihan = filter_var($input['total_tagihan'] ?? null, FILTER_VALIDATE_INT);
$metodePembayaran = strtoupper(trim((string) ($input['metode_pembayaran'] ?? '')));

if ($idPesanan === false || $idPesanan === null || $idPesanan < 1) {
    sendResponse('error', 400, 'id_pesanan harus berupa bilangan bulat positif', null);
}
if ($totalTagihan === false || $totalTagihan === null || $totalTagihan < 1) {
    sendResponse('error', 400, 'total_tagihan harus berupa bilangan bulat positif', null);
}
if (!in_array($metodePembayaran, ['COD', 'QRIS'], true)) {
    sendResponse('error', 400, 'Metode pembayaran harus COD atau QRIS', null);
}

try {
    $stmt = $pdo->prepare(
        'SELECT id_pesanan, total_tagihan, metode_pembayaran, status_pembayaran, status_pesanan
         FROM pesanan
         WHERE id_pesanan = :id_pesanan AND id_pengguna = :id_pengguna'
    );
    $stmt->execute([
        ':id_pesanan' => $idPesanan,
        ':id_pengguna' => $idPengguna,
    ]);
    $pesanan = $stmt->fetch(PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    error_log('Gagal mengambil pesanan untuk pembayaran: ' . $e->getMessage());
    sendResponse('error', 500, 'Terjadi kesalahan saat memproses pembayaran', null);
}

if (!$pesanan) {
    sendResponse('error', 404, 'Pesanan tidak ditemukan', null);
}
if ((int) $pesanan['total_tagihan'] !== $totalTagihan) {
    sendResponse('error', 400, 'total_tagihan tidak sesuai dengan data pesanan', null);
}
if ($pesanan['metode_pembayaran'] !== $metodePembayaran) {
    sendResponse('error', 400, 'Metode pembayaran tidak sesuai dengan data pesanan', null);
}
if ($pesanan['status_pembayaran'] === 'Dibayar') {
    sendResponse('error', 409, 'Pesanan sudah dibayar', null);
}
if ($pesanan['status_pesanan'] === 'Dibatalkan') {
    sendResponse('error', 409, 'Pesanan sudah dibatalkan', null);
}

if ($metodePembayaran === 'COD') {
    sendResponse('OK', 200, 'Checkout COD berhasil. Pembayaran dilakukan saat pesanan diterima.', [
        'id_pesanan' => (int) $pesanan['id_pesanan'],
        'metode_pembayaran' => 'COD',
        'status_pembayaran' => $pesanan['status_pembayaran'],
    ]);
}

$serverKey = getenv('MIDTRANS_SERVER_KEY');
$isProduction = filter_var(getenv('MIDTRANS_IS_PRODUCTION') ?: 'false', FILTER_VALIDATE_BOOLEAN);
$snapUrl = getenv('MIDTRANS_SNAP_URL') ?: 'https://app.sandbox.midtrans.com/snap/v1/transactions';

if ($isProduction) {
    sendResponse('error', 500, 'Endpoint ini hanya dikonfigurasi untuk Midtrans Sandbox', null);
}
if (!$serverKey || trim($serverKey) === '') {
    error_log('MIDTRANS_SERVER_KEY belum dikonfigurasi');
    sendResponse('error', 500, 'Konfigurasi Midtrans belum lengkap', null);
}
if (
    parse_url($snapUrl, PHP_URL_SCHEME) !== 'https'
    || parse_url($snapUrl, PHP_URL_HOST) !== 'app.sandbox.midtrans.com'
) {
    error_log('MIDTRANS_SNAP_URL harus mengarah ke endpoint HTTPS Midtrans Sandbox');
    sendResponse('error', 500, 'Konfigurasi URL Midtrans Sandbox tidak valid', null);
}
if (!function_exists('curl_init')) {
    error_log('Ekstensi PHP cURL tidak tersedia');
    sendResponse('error', 500, 'Ekstensi PHP cURL belum diaktifkan', null);
}

try {
    $midtransOrderId = 'TRM-' . $idPesanan . '-' . time() . '-' . bin2hex(random_bytes(4));
} catch (Throwable $e) {
    error_log('Gagal membuat ID transaksi Midtrans: ' . $e->getMessage());
    sendResponse('error', 500, 'Transaksi pembayaran tidak dapat dibuat', null);
}

$requestBody = json_encode([
    'transaction_details' => [
        'order_id' => $midtransOrderId,
        'gross_amount' => (int) $pesanan['total_tagihan'],
    ],
    'enabled_payments' => ['other_qris', 'gopay', 'shopeepay'],
], JSON_UNESCAPED_UNICODE);

if ($requestBody === false) {
    sendResponse('error', 500, 'Data transaksi pembayaran tidak valid', null);
}

$curl = curl_init($snapUrl);
if ($curl === false) {
    error_log('Gagal menginisialisasi request Midtrans Snap');
    sendResponse('error', 502, 'Tidak dapat memulai koneksi ke layanan pembayaran', null);
}

curl_setopt_array($curl, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => [
        'Accept: application/json',
        'Content-Type: application/json',
        'Authorization: Basic ' . base64_encode($serverKey . ':'),
    ],
    CURLOPT_POSTFIELDS => $requestBody,
    CURLOPT_CONNECTTIMEOUT => 10,
    CURLOPT_TIMEOUT => 30,
    CURLOPT_SSL_VERIFYPEER => false,
    CURLOPT_SSL_VERIFYHOST => 0,
]);

$midtransResponse = curl_exec($curl);
$curlError = curl_error($curl);
$httpStatus = (int) curl_getinfo($curl, CURLINFO_HTTP_CODE);
curl_close($curl);

if ($midtransResponse === false) {
    error_log('Request Midtrans Snap gagal: ' . $curlError);
    sendResponse('error', 502, 'Tidak dapat terhubung ke layanan pembayaran', null);
}

$midtransData = json_decode($midtransResponse, true);
if (
    $httpStatus < 200
    || $httpStatus >= 300
    || !is_array($midtransData)
    || empty($midtransData['token'])
) {
    error_log('Midtrans Snap menolak transaksi (HTTP ' . $httpStatus . '): ' . $midtransResponse);
    sendResponse('error', 502, 'Layanan pembayaran gagal membuat transaksi', null);
}

sendResponse('OK', 200, 'Token pembayaran berhasil dibuat', [
    'id_pesanan' => (int) $pesanan['id_pesanan'],
    'order_id' => $midtransOrderId,
    'snap_token' => $midtransData['token'],
    'redirect_url' => $midtransData['redirect_url'] ?? null,
    'client_key' => getenv('MIDTRANS_CLIENT_KEY') ?: null,
]);
