<?php
/**
 * Endpoint: Cek Status Pembayaran & Sinkronisasi dengan Midtrans Sandbox
 * Method: GET
 * URL: /app/v1/pembayaran/status?id_pesanan=18&order_id=TRM-18-...
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan GET', null);
}

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

requireRole('Pembeli');

$idPengguna = filter_var($_SESSION['user']['id_pengguna'] ?? null, FILTER_VALIDATE_INT);
if ($idPengguna === false || $idPengguna === null || $idPengguna < 1) {
    sendResponse('error', 401, 'Sesi pengguna tidak valid, silakan login kembali', null);
}

$idPesanan = filter_var($_GET['id_pesanan'] ?? null, FILTER_VALIDATE_INT);
$orderId = trim((string) ($_GET['order_id'] ?? ''));

if ($idPesanan === false || $idPesanan === null || $idPesanan < 1) {
    sendResponse('error', 400, 'Parameter id_pesanan harus berupa bilangan bulat positif', null);
}

try {
    $stmt = $pdo->prepare(
        'SELECT id_pesanan, total_tagihan, metode_pembayaran, status_pembayaran, status_pesanan, waktu_pesan
         FROM pesanan
         WHERE id_pesanan = :id_pesanan AND id_pengguna = :id_pengguna'
    );
    $stmt->execute([
        ':id_pesanan' => $idPesanan,
        ':id_pengguna' => $idPengguna,
    ]);
    $pesanan = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$pesanan) {
        sendResponse('error', 404, 'Pesanan tidak ditemukan', null);
    }

    // Jika metode QRIS dan belum dibayar, coba sinkronisasi status ke Midtrans API
    if ($pesanan['metode_pembayaran'] === 'QRIS' && $pesanan['status_pembayaran'] === 'Belum dibayar' && $orderId !== '') {
        $serverKey = getenv('MIDTRANS_SERVER_KEY');
        if ($serverKey && trim($serverKey) !== '') {
            $statusUrl = 'https://api.sandbox.midtrans.com/v2/' . urlencode($orderId) . '/status';
            $ch = curl_init($statusUrl);
            curl_setopt_array($ch, [
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_HTTPHEADER => [
                    'Accept: application/json',
                    'Authorization: Basic ' . base64_encode($serverKey . ':')
                ],
                CURLOPT_TIMEOUT => 10,
                CURLOPT_SSL_VERIFYPEER => false,
                CURLOPT_SSL_VERIFYHOST => 0
            ]);
            $rawStatus = curl_exec($ch);
            $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);

            if ($httpCode === 200 && $rawStatus) {
                $midtransData = json_decode($rawStatus, true);
                $transStatus = (string) ($midtransData['transaction_status'] ?? '');
                
                if (in_array($transStatus, ['settlement', 'capture'], true)) {
                    $updateStmt = $pdo->prepare(
                        "UPDATE pesanan 
                         SET status_pembayaran = 'Dibayar', status_pesanan = 'Sedang Diproses' 
                         WHERE id_pesanan = :id_pesanan AND metode_pembayaran = 'QRIS'"
                    );
                    $updateStmt->execute([':id_pesanan' => $idPesanan]);
                    $pesanan['status_pembayaran'] = 'Dibayar';
                    $pesanan['status_pesanan'] = 'Sedang Diproses';
                } elseif (in_array($transStatus, ['expire', 'cancel'], true)) {
                    $updateStmt = $pdo->prepare(
                        "UPDATE pesanan 
                         SET status_pesanan = 'Dibatalkan' 
                         WHERE id_pesanan = :id_pesanan AND metode_pembayaran = 'QRIS'"
                    );
                    $updateStmt->execute([':id_pesanan' => $idPesanan]);
                    $pesanan['status_pesanan'] = 'Dibatalkan';
                }
            }
        }
    }

    sendResponse('OK', 200, 'Status pembayaran berhasil diambil', [
        'id_pesanan'        => (int) $pesanan['id_pesanan'],
        'metode_pembayaran' => $pesanan['metode_pembayaran'],
        'status_pembayaran' => $pesanan['status_pembayaran'],
        'status_pesanan'    => $pesanan['status_pesanan'],
        'total_tagihan'     => (int) $pesanan['total_tagihan'],
    ]);
} catch (PDOException $e) {
    error_log('Gagal memeriksa status pesanan: ' . $e->getMessage());
    sendResponse('error', 500, 'Terjadi kesalahan saat memeriksa status pembayaran', null);
}
