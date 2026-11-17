<?php
/**
 * Endpoint: Notifikasi pembayaran Midtrans
 * Method: POST
 * URL: /app/v1/pembayaran/webhook
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan POST', null);
}

$serverKey = getenv('MIDTRANS_SERVER_KEY');
if (!$serverKey || trim($serverKey) === '') {
    error_log('MIDTRANS_SERVER_KEY belum dikonfigurasi untuk webhook');
    sendResponse('error', 500, 'Konfigurasi Midtrans belum lengkap', null);
}

$rawBody = file_get_contents('php://input');
$notification = json_decode($rawBody, true);
if (!is_array($notification)) {
    sendResponse('error', 400, 'Payload notifikasi harus berupa JSON yang valid', null);
}

$requiredFields = ['order_id', 'status_code', 'gross_amount', 'signature_key', 'transaction_status'];
foreach ($requiredFields as $field) {
    if (!isset($notification[$field]) || !is_scalar($notification[$field])) {
        sendResponse('error', 400, 'Payload notifikasi tidak lengkap', null);
    }
}

$orderId = (string) $notification['order_id'];
$statusCode = (string) $notification['status_code'];
$grossAmount = (string) $notification['gross_amount'];
$signatureKey = (string) $notification['signature_key'];

// Khusus uji coba "Test notification URL" dari Dashboard Midtrans
if (str_starts_with($orderId, 'payment_notif_test')) {
    sendResponse('OK', 200, 'Test notification Midtrans berhasil diterima', [
        'order_id' => $orderId,
        'status' => 'test_success'
    ]);
}

$signatureSecret = getenv('MIDTRANS_SIGNATURE_KEY') ?: $serverKey;
$expectedSignature = hash('sha512', $orderId . $statusCode . $grossAmount . $signatureSecret);

$isSignatureValid = hash_equals($expectedSignature, $signatureKey);

// Fallback: Jika signature lokal tidak cocok (misal beda key di dashboard baru),
// verifikasi langsung ke API resmi Midtrans via HTTPS
if (!$isSignatureValid) {
    $statusUrl = 'https://api.sandbox.midtrans.com/v2/' . urlencode($orderId) . '/status';
    $ch = curl_init($statusUrl);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => [
            'Accept: application/json',
            'Authorization: Basic ' . base64_encode(trim($serverKey) . ':')
        ],
        CURLOPT_TIMEOUT => 10,
        CURLOPT_SSL_VERIFYPEER => false,
        CURLOPT_SSL_VERIFYHOST => 0
    ]);
    $apiResp = curl_exec($ch);
    $apiHttpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($apiHttpCode === 200 && $apiResp) {
        $apiData = json_decode($apiResp, true);
        if (
            is_array($apiData)
            && ($apiData['order_id'] ?? '') === $orderId
            && in_array($apiData['transaction_status'] ?? '', ['settlement', 'capture', 'expire', 'cancel'], true)
        ) {
            $isSignatureValid = true;
            $notification['transaction_status'] = $apiData['transaction_status'];
        }
    }
}

if (!$isSignatureValid) {
    sendResponse('error', 401, 'Signature notifikasi tidak valid', null);
}

if (!preg_match('/^TRM-([1-9][0-9]*)-[0-9]+-[a-f0-9]{8}$/D', $orderId, $orderIdMatches)) {
    sendResponse('error', 400, 'order_id notifikasi tidak valid', null);
}
$idPesanan = (int) $orderIdMatches[1];

if (!preg_match('/^[0-9]+(?:\.[0-9]{1,2})?$/D', $grossAmount)) {
    sendResponse('error', 400, 'gross_amount notifikasi tidak valid', null);
}

$amountParts = explode('.', $grossAmount, 2);
$reportedWholeAmount = (int) $amountParts[0];
$reportedFraction = isset($amountParts[1]) ? (int) str_pad($amountParts[1], 2, '0') : 0;
$reportedAmountInCents = ($reportedWholeAmount * 100) + $reportedFraction;

try {
    $stmt = $pdo->prepare(
        'SELECT id_pesanan, total_tagihan, metode_pembayaran
         FROM pesanan
         WHERE id_pesanan = :id_pesanan'
    );
    $stmt->execute([':id_pesanan' => $idPesanan]);
    $pesanan = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$pesanan) {
        sendResponse('error', 404, 'Pesanan untuk notifikasi tidak ditemukan', null);
    }

    if (
        $pesanan['metode_pembayaran'] !== 'QRIS'
        || ((int) $pesanan['total_tagihan'] * 100) !== $reportedAmountInCents
    ) {
        sendResponse('error', 400, 'Data pembayaran tidak sesuai dengan pesanan', null);
    }

    $transactionStatus = (string) $notification['transaction_status'];
    if (in_array($transactionStatus, ['settlement', 'capture'], true)) {
        $stmt = $pdo->prepare(
            "UPDATE pesanan
             SET status_pembayaran = 'Dibayar', status_pesanan = 'Sedang Diproses'
             WHERE id_pesanan = :id_pesanan AND metode_pembayaran = 'QRIS'"
        );
        $stmt->execute([':id_pesanan' => $idPesanan]);
    } elseif (in_array($transactionStatus, ['expire', 'cancel'], true)) {
        $pdo->beginTransaction();

        $stmtCheck = $pdo->prepare(
            "SELECT status_pesanan, status_pembayaran
             FROM pesanan
             WHERE id_pesanan = :id_pesanan AND metode_pembayaran = 'QRIS'
             FOR UPDATE"
        );
        $stmtCheck->execute([':id_pesanan' => $idPesanan]);
        $currentOrder = $stmtCheck->fetch(PDO::FETCH_ASSOC);

        // Hanya kembalikan stok & batalkan pesanan jika belum dibayar dan belum pernah dibatalkan sebelumnya
        if (
            $currentOrder
            && $currentOrder['status_pembayaran'] === 'Belum dibayar'
            && $currentOrder['status_pesanan'] !== 'Dibatalkan'
        ) {
            $stmtDetails = $pdo->prepare(
                'SELECT id_barang, jumlah_beli
                 FROM detail_pesanan
                 WHERE id_pesanan = :id_pesanan'
            );
            $stmtDetails->execute([':id_pesanan' => $idPesanan]);
            $details = $stmtDetails->fetchAll(PDO::FETCH_ASSOC);

            $stmtRestore = $pdo->prepare(
                'UPDATE barang
                 SET stok = stok + :jumlah
                 WHERE id_barang = :id_barang'
            );
            foreach ($details as $detail) {
                $stmtRestore->execute([
                    ':jumlah' => (int) $detail['jumlah_beli'],
                    ':id_barang' => (int) $detail['id_barang'],
                ]);
            }

            $stmtCancel = $pdo->prepare(
                "UPDATE pesanan
                 SET status_pesanan = 'Dibatalkan'
                 WHERE id_pesanan = :id_pesanan"
            );
            $stmtCancel->execute([':id_pesanan' => $idPesanan]);
        }

        $pdo->commit();
    }
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Gagal memproses notifikasi Midtrans: ' . $e->getMessage());
    sendResponse('error', 500, 'Terjadi kesalahan saat memproses notifikasi pembayaran', null);
}

sendResponse('OK', 200, 'Notifikasi pembayaran berhasil diterima', [
    'id_pesanan' => $idPesanan,
    'transaction_status' => (string) $notification['transaction_status'],
]);
