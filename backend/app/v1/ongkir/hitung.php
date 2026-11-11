<?php
/**
 * Endpoint: Hitung Tarif Ongkos Kirim Otomatis
 * Method: POST
 * URL: /app/v1/ongkir/hitung
 * 
 * Issue #14: PPL-12 Ongkos Kirim (API Pengiriman)
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan POST', null);
}

$input = getJsonInput();

$idTujuan = filter_var($input['id_tujuan'] ?? null, FILTER_VALIDATE_INT);
$beratGram = filter_var($input['berat_gram'] ?? null, FILTER_VALIDATE_INT);
$kurir = strtolower(trim((string) ($input['kurir'] ?? 'jne')));

if ($idTujuan === false || $idTujuan === null || $idTujuan <= 0) {
    sendResponse('error', 400, 'Parameter id_tujuan wajib diisi dan berupa angka ID destinasi valid', null);
}

if ($beratGram === false || $beratGram === null || $beratGram <= 0) {
    sendResponse('error', 400, 'Parameter berat_gram wajib diisi dan minimal 1 gram', null);
}

if (empty($kurir)) {
    $kurir = 'jne';
}

$apiKey = getenv('RAJAONGKIR_API_KEY');
$baseUrl = getenv('RAJAONGKIR_BASE_URL') ?: 'https://rajaongkir.komerce.id/api/v1';

if (empty($apiKey) || $apiKey === 'isi_api_key_rajaongkir_disini') {
    sendResponse('error', 500, 'Konfigurasi RAJAONGKIR_API_KEY belum disetel pada server', null);
}

// 1. Ambil lokasi asal toko dari tabel pengaturan_warung (atau default 31517 Sleman jika belum diset)
$originId = 31517;
try {
    $stmt = $pdo->query('SELECT lokasi_asal_id FROM pengaturan_warung LIMIT 1');
    $warung = $stmt->fetch();
    if (!empty($warung['lokasi_asal_id'])) {
        $originId = (int) $warung['lokasi_asal_id'];
    }
} catch (PDOException $e) {
    // Gunakan fallback default originId jika tabel belum ada atau koneksi gagal
    error_log("Gagal membaca pengaturan_warung: " . $e->getMessage());
}

// 2. Request hitung ongkir ke API Komerce RajaOngkir
$postFields = http_build_query([
    'origin'      => $originId,
    'destination' => $idTujuan,
    'weight'      => $beratGram,
    'courier'     => $kurir
]);

$url = rtrim($baseUrl, '/') . '/calculate/domestic-cost';

$ch = curl_init();
curl_setopt_array($ch, [
    CURLOPT_URL            => $url,
    CURLOPT_POST           => true,
    CURLOPT_POSTFIELDS     => $postFields,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER     => [
        'key: ' . $apiKey,
        'Content-Type: application/x-www-form-urlencoded',
        'Accept: application/json'
    ],
    CURLOPT_TIMEOUT        => 15,
    CURLOPT_SSL_VERIFYPEER => false // untuk lingkungan local development
]);

$rawResponse = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlError = curl_error($ch);
curl_close($ch);

if ($rawResponse === false || !empty($curlError)) {
    error_log("Curl error RajaOngkir hitung: " . $curlError);
    sendResponse('error', 500, 'Gagal terhubung ke layanan API Pengiriman', null);
}

$response = json_decode($rawResponse, true);

if ($httpCode !== 200 || !isset($response['data']) || !is_array($response['data'])) {
    $errorMsg = $response['message'] ?? 'Gagal menghitung tarif ongkos kirim';
    sendResponse('error', $httpCode >= 400 && $httpCode < 500 ? 400 : 500, $errorMsg, null);
}

// Format daftar tarif
$tarifList = [];
foreach ($response['data'] as $item) {
    $etd = (string) ($item['etd'] ?? '');
    if ($etd !== '' && stripos($etd, 'hari') === false) {
        $etd = str_ireplace('day', 'hari', $etd);
    }

    $tarifList[] = [
        'name'        => (string) ($item['name'] ?? ''),
        'code'        => (string) ($item['code'] ?? $kurir),
        'service'     => (string) ($item['service'] ?? ''),
        'description' => (string) ($item['description'] ?? ''),
        'cost'        => (int) ($item['cost'] ?? 0),
        'etd'         => $etd
    ];
}

sendResponse('OK', 200, 'Tarif ongkos kirim berhasil dihitung', $tarifList);
