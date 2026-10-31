# 📂 Backend PHP Native — Toko Rejeki Moro

Folder ini berisi source code **REST API Backend (PHP Dasar / Procedural)** yang mengembalikan response dalam format **JSON**.

## Struktur Folder Backend
```text
backend/
├── config/             # Konfigurasi koneksi database (mysqli / PDO) & CORS header
├── helpers/            # Fungsi bantuan umum (format response JSON, validasi input, autentikasi)
├── api/                # Endpoint API yang dikelompokkan per modul fitur
│   ├── auth/           # Endpoint autentikasi (login.php, register.php, logout.php)
│   ├── produk/         # Endpoint manajemen produk (list.php, detail.php, tambah.php, ubah.php, hapus.php)
│   └── transaksi/      # Endpoint transaksi & kasir (checkout.php, riwayat.php, laporan.php)
├── database/           # File dump SQL (.sql) skema tabel dan data awal (seeder)
└── docs/               # Dokumentasi spesifikasi API (api-spec.json & Swagger UI)
```
