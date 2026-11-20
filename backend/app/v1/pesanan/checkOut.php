<?php
/**
 * Endpoint: Buat Pesanan Baru (Checkout)
 * Method: POST
 * URL: /app/v1/pesanan/buat
 */

require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../helpers/warung.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse('error', 405, 'Method tidak diizinkan. Gunakan POST', null);
}

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Proteksi hak akses khusus Pembeli
requireRole('Pembeli');
$idPengguna = filter_var($_SESSION['user']['id_pengguna'] ?? null, FILTER_VALIDATE_INT);
if ($idPengguna === false || $idPengguna === null || $idPengguna < 1) {
    sendResponse('error', 401, 'Sesi pengguna tidak valid, silakan login kembali', null);
}

$input = getJsonInput();
$alamatPengiriman = trim((string) ($input['alamat_pengiriman'] ?? ''));
$catatanPesanan = trim((string) ($input['catatan_pesanan'] ?? ''));
$metodeInput = strtoupper(trim((string) ($input['metode_pembayaran'] ?? '')));

if ($alamatPengiriman === '') {
    sendResponse('error', 400, 'Alamat pengiriman wajib diisi', null);
}

// Sesuaikan dengan ENUM('COD', 'QRIS') di tabel pesanan
if (!in_array($metodeInput, ['COD', 'QRIS'], true)) {
    sendResponse('error', 400, 'Metode pembayaran harus COD atau QRIS', null);
}

// Integrasi Ongkos Kirim Dinamis (PPL-12)
$lokasiTujuanId = filter_var($input['lokasi_tujuan_id'] ?? null, FILTER_VALIDATE_INT);
$lokasiTujuanNama = trim((string) ($input['lokasi_tujuan_nama'] ?? ''));
$kurir = trim((string) ($input['kurir'] ?? ''));
$ongkosKirim = filter_var($input['ongkos_kirim'] ?? null, FILTER_VALIDATE_INT);

// Fallback jika tidak dikirim (backward-compatible)
if ($lokasiTujuanId === false || $lokasiTujuanId === null) {
    $lokasiTujuanId = 0;
}
if ($lokasiTujuanNama === '') {
    $lokasiTujuanNama = 'Toko Rejeki Moro';
}
if ($kurir === '') {
    $kurir = 'Kurir Toko';
}
if ($ongkosKirim === false || $ongkosKirim === null || $ongkosKirim < 0) {
    $ongkosKirim = 5000;
}

$statusPembayaran = 'Belum dibayar';
$statusPesanan = 'Masuk Antrean';


try {

    requireWarungBuka($pdo);
    
    $pdo->beginTransaction();

    // 1. Ambil isi keranjang pengguna & kunci baris barang (FOR UPDATE) agar stok aman
    $stmt = $pdo->prepare(
        'SELECT k.id_barang, k.jumlah, b.nama_barang, b.harga, b.stok, b.status_aktif
         FROM keranjang k
         INNER JOIN barang b ON b.id_barang = k.id_barang
         WHERE k.id_pengguna = :id_pengguna
         FOR UPDATE'
    );
    $stmt->execute([':id_pengguna' => $idPengguna]);
    $cartItems = $stmt->fetchAll(PDO::FETCH_ASSOC);

    if (empty($cartItems)) {
        $pdo->rollBack();
        sendResponse('error', 400, 'Keranjang belanja kosong', null);
    }

    // 2. Validasi stok & status aktif secara real-time, lalu hitung subtotal
    $subtotal = 0;
    foreach ($cartItems as $item) {
        if ((int) $item['status_aktif'] !== 1) {
            $pdo->rollBack();
            sendResponse('error', 400, 'Barang "' . $item['nama_barang'] . '" sudah tidak aktif', null);
        }
        if ((int) $item['jumlah'] > (int) $item['stok']) {
            $pdo->rollBack();
            sendResponse('error', 400, 'Stok "' . $item['nama_barang'] . '" tidak mencukupi (tersisa ' . $item['stok'] . ')', null);
        }
        $subtotal += ((int) $item['harga']) * ((int) $item['jumlah']);
    }

    $totalTagihan = $subtotal + $ongkosKirim;

    // 3. Insert ke tabel `pesanan`
    $stmtPesanan = $pdo->prepare(
        'INSERT INTO pesanan (
            id_pengguna, alamat_pengiriman, lokasi_tujuan_id, lokasi_tujuan_nama,
            kurir, ongkos_kirim, total_tagihan, catatan_pesanan,
            metode_pembayaran, status_pembayaran, status_pesanan
        ) VALUES (
            :id_pengguna, :alamat_pengiriman, :lokasi_tujuan_id, :lokasi_tujuan_nama,
            :kurir, :ongkos_kirim, :total_tagihan, :catatan_pesanan,
            :metode_pembayaran, :status_pembayaran, :status_pesanan
        )'
    );

    $stmtPesanan->execute([
        ':id_pengguna'        => $idPengguna,
        ':alamat_pengiriman'  => $alamatPengiriman,
        ':lokasi_tujuan_id'   => $lokasiTujuanId,
        ':lokasi_tujuan_nama' => $lokasiTujuanNama,
        ':kurir'              => $kurir,
        ':ongkos_kirim'       => $ongkosKirim,
        ':total_tagihan'      => $totalTagihan,
        ':catatan_pesanan'    => $catatanPesanan !== '' ? $catatanPesanan : null,
        ':metode_pembayaran'  => $metodeInput,
        ':status_pembayaran'  => $statusPembayaran,
        ':status_pesanan'     => $statusPesanan,
    ]);

    $idPesanan = (int) $pdo->lastInsertId();

    // 4. Insert ke `detail_pesanan` & potong stok di tabel `barang`
    $stmtDetail = $pdo->prepare(
        'INSERT INTO detail_pesanan (id_pesanan, id_barang, jumlah_beli, harga_satuan)
         VALUES (:id_pesanan, :id_barang, :jumlah_beli, :harga_satuan)'
    );

    $stmtUpdateStok = $pdo->prepare(
        'UPDATE barang SET stok = stok - :jumlah WHERE id_barang = :id_barang'
    );

    $responseItems = [];
    foreach ($cartItems as $item) {
        $idBarang = (int) $item['id_barang'];
        $jumlahBeli = (int) $item['jumlah'];
        $hargaSatuan = (int) $item['harga'];

        $stmtDetail->execute([
            ':id_pesanan'   => $idPesanan,
            ':id_barang'    => $idBarang,
            ':jumlah_beli'  => $jumlahBeli,
            ':harga_satuan' => $hargaSatuan,
        ]);

        $stmtUpdateStok->execute([
            ':jumlah'    => $jumlahBeli,
            ':id_barang' => $idBarang,
        ]);

        $responseItems[] = [
            'id'       => $idBarang,
            'nama'     => $item['nama_barang'],
            'quantity' => $jumlahBeli,
            'harga'    => $hargaSatuan,
            'subtotal' => $hargaSatuan * $jumlahBeli,
        ];
    }

    // 5. Kosongkan keranjang pembeli
    $stmtClear = $pdo->prepare('DELETE FROM keranjang WHERE id_pengguna = :id_pengguna');
    $stmtClear->execute([':id_pengguna' => $idPengguna]);

    $pdo->commit();

    // Kembalikan data dengan struktur yang langsung cocok untuk halaman PaymentSuccess.jsx
    sendResponse('OK', 201, 'Pesanan berhasil dibuat', [
        'id'            => $idPesanan,
        'items'         => $responseItems,
        'address'       => $alamatPengiriman,
        'destinationId' => $lokasiTujuanId,
        'destination'   => $lokasiTujuanNama,
        'courier'       => $kurir,
        'note'          => $catatanPesanan,
        'paymentMethod' => strtolower($metodeInput),
        'subtotal'      => $subtotal,
        'shippingFee'   => $ongkosKirim,
        'total'         => $totalTagihan,
        'statusPayment' => $statusPembayaran,
        'statusOrder'   => $statusPesanan,
    ]);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Gagal membuat pesanan: ' . $e->getMessage());
    sendResponse('error', 500, 'Terjadi kesalahan saat memproses pesanan', null);
}