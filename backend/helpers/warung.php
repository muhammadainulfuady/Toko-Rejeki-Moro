<?php
//Dipakai oleh endpoint warung, checkOut.php, dan keranjang/add.php//

require_once __DIR__ . '/response.php';

// Ambil satu baris pengaturan warung. Hasilnya null kalau tabel masih kosong.
function getPengaturanWarung($pdo) {
    $stmt = $pdo->query(
        'SELECT id_pengaturan_warung, status_buka, no_whatsapp_warung, lokasi_asal_id, lokasi_asal_nama
         FROM pengaturan_warung
         ORDER BY id_pengaturan_warung ASC
         LIMIT 1'
    );
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    return $row ? $row : null;
}

// Cek warung buka atau tidak. Kalau tabel masih kosong, dianggap buka.
function isWarungBuka($pdo) {
    $row = getPengaturanWarung($pdo);
    if ($row === null) {
        return true;
    }
    return (int) $row['status_buka'] === 1;
}

// Hentikan request dengan error kalau warung sedang tutup.
function requireWarungBuka($pdo, $pesan = 'Warung sedang tutup. Pembeli tidak dapat membuat pesanan baru.') {
    if (!isWarungBuka($pdo)) {
        sendResponse('error', 400, $pesan, null);
    }
}