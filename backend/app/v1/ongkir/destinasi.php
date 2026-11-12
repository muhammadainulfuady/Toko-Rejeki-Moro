<?php
/**
 * Endpoint: Pencarian Destinasi Domestik (Autocomplete Kota/Kecamatan)
 * Method: GET
 * URL: /app/v1/ongkir/destinasi?search=nama_lokasi
 * 
 * Issue #14: PPL-12 Ongkos Kirim (API Pengiriman)
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan GET', null);
}

$search = trim((string) ($_GET['search'] ?? ''));

if ($search === '' || mb_strlen($search) < 3) {
    sendResponse('error', 400, 'Parameter search wajib diisi minimal 3 karakter', null);
}

$apiKey = getenv('RAJAONGKIR_API_KEY');
$baseUrl = getenv('RAJAONGKIR_BASE_URL') ?: 'https://rajaongkir.komerce.id/api/v1';

if (empty($apiKey) || $apiKey === 'isi_api_key_rajaongkir_disini') {
    sendResponse('error', 500, 'Konfigurasi RAJAONGKIR_API_KEY belum disetel pada server', null);
}

$url = rtrim($baseUrl, '/') . '/destination/domestic-destination?search=' . urlencode($search);

$ch = curl_init();
curl_setopt_array($ch, [
    CURLOPT_URL => $url,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => [
        'key: ' . $apiKey,
        'Accept: application/json'
    ],
    CURLOPT_TIMEOUT => 15,
    CURLOPT_SSL_VERIFYPEER => false // untuk lingkungan local development
]);

$rawResponse = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlError = curl_error($ch);
curl_close($ch);

if ($rawResponse === false || !empty($curlError)) {
    error_log("Curl error RajaOngkir destinasi: " . $curlError);
    sendResponse('error', 500, 'Gagal terhubung ke layanan API Pengiriman', null);
}

$response = json_decode($rawResponse, true);

if ($httpCode !== 200 || !isset($response['data']) || !is_array($response['data'])) {
    $errorMsg = $response['message'] ?? 'Gagal mengambil data destinasi dari API kurir';
    sendResponse('error', $httpCode >= 400 && $httpCode < 500 ? 400 : 500, $errorMsg, null);
}

// Format daftar destinasi
$destinasiList = [];
foreach ($response['data'] as $item) {
    $destinasiList[] = [
        'id'               => (int) ($item['id'] ?? 0),
        'label'            => (string) ($item['label'] ?? ''),
        'subdistrict_name' => (string) ($item['subdistrict_name'] ?? ''),
        'district_name'    => (string) ($item['district_name'] ?? ''),
        'city_name'        => (string) ($item['city_name'] ?? ''),
        'province_name'    => (string) ($item['province_name'] ?? ''),
        'zip_code'         => (string) ($item['zip_code'] ?? '')
    ];
}

sendResponse('OK', 200, 'Data destinasi berhasil diambil', $destinasiList);
