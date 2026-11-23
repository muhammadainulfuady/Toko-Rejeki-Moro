<?php
/**
 * Koneksi Database MySQL (PDO)
 * Toko Rejeki Moro Backend
 * 
 * Membaca variabel dari file backend/.env
 */

// Fungsi sederhana membaca file .env
function loadEnv($envPath) {
    if (!file_exists($envPath)) {
        return;
    }
    $lines = file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        $line = trim($line);
        if ($line === '' || strpos($line, '#') === 0) {
            continue;
        }
        if (strpos($line, '=') !== false) {
            list($name, $value) = explode('=', $line, 2);
            $name = trim($name);
            $value = trim($value, " \t\n\r\0\x0B\"'");
            if (!array_key_exists($name, $_SERVER) && !array_key_exists($name, $_ENV)) {
                putenv("$name=$value");
                $_ENV[$name] = $value;
                $_SERVER[$name] = $value;
            }
        }
    }
}

// Load backend/.env
loadEnv(__DIR__ . '/../.env');

$dbHost = getenv('DB_HOST') ?: (getenv('MYSQLHOST') ?: '127.0.0.1');
$dbPort = getenv('DB_PORT') ?: (getenv('MYSQLPORT') ?: '3306');
$dbName = getenv('DB_NAME') ?: (getenv('MYSQLDATABASE') ?: 'tokorejekimoro');
$dbUser = getenv('DB_USER') ?: (getenv('MYSQLUSER') ?: 'root');
$dbPass = getenv('DB_PASS') !== false ? getenv('DB_PASS') : (getenv('MYSQLPASSWORD') !== false ? getenv('MYSQLPASSWORD') : '');

// Dukung koneksi via URL tunggal Railway (MYSQL_PRIVATE_URL / MYSQL_URL / DATABASE_URL)
if ($dbUrl = (getenv('MYSQL_PRIVATE_URL') ?: (getenv('MYSQL_URL') ?: getenv('DATABASE_URL')))) {
    $parts = parse_url($dbUrl);
    if ($parts) {
        $dbHost = $parts['host'] ?? $dbHost;
        $dbPort = $parts['port'] ?? $dbPort;
        $dbUser = $parts['user'] ?? $dbUser;
        $dbPass = $parts['pass'] ?? $dbPass;
        $dbName = ltrim($parts['path'] ?? '', '/') ?: $dbName;
    }
}

try {
    $dsn = "mysql:host={$dbHost};port={$dbPort};dbname={$dbName};charset=utf8mb4";
    $pdo = new PDO($dsn, $dbUser, $dbPass, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
} catch (PDOException $e) {
    // Membutuhkan helper response jika diakses dari API
    if (file_exists(__DIR__ . '/../helpers/response.php')) {
        require_once __DIR__ . '/../helpers/response.php';
        sendResponse('error', 500, 'Koneksi ke database gagal: ' . $e->getMessage(), null);
    } else {
        http_response_code(500);
        echo json_encode([
            'status'  => 'error',
            'code'    => 500,
            'message' => 'Koneksi ke database gagal: ' . $e->getMessage(),
            'data'    => null
        ]);
        exit();
    }
}
