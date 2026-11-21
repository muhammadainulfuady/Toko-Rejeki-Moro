<?php
/**
 * Definisi Route API Backend
 * Toko Rejeki Moro (app/v1)
 */

require_once __DIR__ . '/../helpers/Router.php';

$router = new Router();

// ==========================================
// PPL-01: Autentikasi Pengguna (Issue #5)
// ==========================================
$router->post('/app/v1/auth/register', 'auth/register.php');
$router->post('/app/v1/auth/login',    'auth/login.php');
$router->get('/app/v1/auth/me',        'auth/me.php');
$router->post('/app/v1/auth/logout',   'auth/logout.php');

// ==========================================
// PPL-02: Tambah Barang
// ==========================================
$router->post('/app/v1/barang/create', 'barang/create.php');
$router->get('/app/v1/barang',         'barang/index.php');
$router->get('/app/v1/kategori',       'kategori/index.php');

// ==========================================
// PPL-03 & PPL-04: Ubah & Hapus Barang & Kelola Stok
// ==========================================
$router->get('/app/v1/barang/daftar',    'barang/list.php');
$router->put('/app/v1/barang/ubah',      'barang/update.php');
$router->delete('/app/v1/barang/hapus',  'barang/delete.php');

// ==========================================
// PPL-20: Daftar Barang Jarang Dibeli (Issue #22)
// ==========================================
$router->get('/app/v1/barang/jarang-dibeli', 'barang/jarang_dibeli.php');

// ==========================================
// PPL-09: Keranjang Belanja Pembeli
// ==========================================
$router->get('/app/v1/keranjang/daftar',    'keranjang/list.php');
$router->post('/app/v1/keranjang/tambah',   'keranjang/add.php');
$router->put('/app/v1/keranjang/ubah',      'keranjang/update.php');
$router->delete('/app/v1/keranjang/hapus',  'keranjang/delete.php');

// ==========================================
// PPL-02 / PPL-05: Daftar Kategori
// ==========================================
$router->get('/app/v1/kategori/daftar', 'kategori/list.php');

// ==========================================
// PPL-10: Checkout & Pesanan Pembeli
// ==========================================
$router->post('/app/v1/pesanan/create', 'pesanan/checkOut.php');

// ==========================================
// PPL-15: Daftar Pesanan Masuk & Detail Pesanan Penjual
// ==========================================
$router->get('/app/v1/pesanan/list',   'pesanan/list.php');
$router->get('/app/v1/pesanan/detail', 'pesanan/detail.php');

// ==========================================
// PPL-16: Status Pesanan Pembeli & Update oleh Penjual
// ==========================================
$router->post('/app/v1/pesanan/update_status', 'pesanan/update_status.php');
$router->get('/app/v1/pesanan/riwayat', 'pesanan/riwayat.php');

// ==========================================
// PPL-12: Ongkos Kirim (API Pengiriman RajaOngkir Komerce)
// ==========================================
$router->get('/app/v1/ongkir/destinasi', 'ongkir/destinasi.php');
$router->post('/app/v1/ongkir/hitung',    'ongkir/hitung.php');

// ==========================================
// PPL-13: Pembayaran COD & QRIS Midtrans Sandbox
// ==========================================
$router->post('/app/v1/pembayaran/checkout', 'pembayaran/checkout.php');
$router->get('/app/v1/pembayaran/status',   'pembayaran/status.php');
$router->post('/app/v1/pembayaran/webhook',  'pembayaran/webhook.php');

// ==========================================
// PPL-18: Komunikasi via WhatsApp
// ==========================================
$router->get('/app/v1/warung/whatsapp', 'warung/whatsapp.php');
$router->put('/app/v1/warung/update_whatsapp', 'warung/update_whatsapp.php');
// PPL-08: Status Buka / Tutup Warung
// ==========================================
$router->get('/app/v1/warung/status',         'warung/status.php');
$router->post('/app/v1/warung/update_status', 'warung/updateStatus.php');

// ==========================================
// PPL-19: Daftar 5 Barang Terpopuler (Dashboard Penjual)
// ==========================================
$router->get('/app/v1/laporan/terpopuler', 'laporan/terpopuler.php');

return $router;
