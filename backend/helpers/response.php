<?php
/**
 * Helper Standar Response JSON & CORS
 * Toko Rejeki Moro Backend
 * 
 * Format Standar Konsisten:
 * {
 *   "status": "OK" / "error",
 *   "code": 200 / 400 / 401 / 404 / 409 / 500,
 *   "message": "Pesan status...",
 *   "data": { ... } / null
 * }
 */

// Konfigurasi Cookie Sesi Lintas Domain (Cross-Origin Vercel <-> Railway)
if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params([
        'lifetime' => 86400 * 7,
        'path' => '/',
        'domain' => '',
        'secure' => true,
        'httponly' => true,
        'samesite' => 'None',
    ]);
}

// Izinkan CORS untuk Swagger UI & Frontend Vercel
$origin = $_SERVER['HTTP_ORIGIN'] ?? '*';
header("Access-Control-Allow-Origin: {$origin}");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

// Tangani Preflight Request dari Browser (OPTIONS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

/**
 * Mengirimkan response JSON terstandar
 * 
 * @param string $status "OK" atau "error"
 * @param int $code HTTP Status Code
 * @param string $message Keterangan hasil eksekusi
 * @param mixed $data Data objek/array jika OK, atau null jika error
 */
function sendResponse($status, $code, $message, $data = null) {
    if (session_status() === PHP_SESSION_ACTIVE) {
        session_write_close();
    }
    http_response_code($code);
    echo json_encode([
        'status'  => $status,
        'code'    => $code,
        'message' => $message,
        'data'    => ($status === 'OK') ? $data : null
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

/**
 * Mengambil body JSON dari request (php://input)
 * 
 * @return array
 */
function getJsonInput() {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

/**
 * Mengambil data gabungan dari $_POST (form-data teks) dan $_FILES (file upload)
 */
function getMultipartInput() {
    // Gabungkan data teks dari $_POST dan file dari $_FILES
    $data = array_merge($_POST, $_FILES);
    return $data;
}


/**
 * Mengecek apakah user sudah login dan memiliki peran yang sesuai.
 */
function requireRole($roleRequired = 'Penjual') {
    // Jalankan session_start jika belum aktif
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }

    // 1. Cek apakah user sudah login (apakah session 'user' ada)
    if (!isset($_SESSION['user'])) {
        sendResponse('error', 401, 'Anda belum login. Akses ditolak.', null);
    }

    // 2. Cek apakah peran user sesuai dengan yang diminta (misal: 'Penjual')
    if ($_SESSION['user']['peran'] !== $roleRequired) {
        sendResponse('error', 403, 'Akses ditolak. Fitur ini khusus untuk ' . $roleRequired, null);
    }
}