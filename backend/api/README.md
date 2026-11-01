# Folder `api/`

Folder ini menyimpan seluruh file endpoint API (**PHP Native**) yang menerima request dari Frontend dan mengembalikan response dalam format **JSON**.

## Pembagian Modul Sub-folder (`api/`)

| Sub-folder | Tabel Database / Integrasi | User Story Terkait |
| :--- | :--- | :--- |
| **`auth/`** | Tabel `pengguna` | `PPL-01` (Registrasi, Login, Logout) |
| **`kategori/`** | Tabel `kategori` | `PPL-02`, `PPL-05` (Daftar & Filter Kategori) |
| **`barang/`** | Tabel `barang` | `PPL-02`, `PPL-03`, `PPL-04`, `PPL-05`, `PPL-06`, `PPL-07` (CRUD Barang, Stok, Search, Stok Habis) |
| **`keranjang/`** | Tabel `keranjang` | `PPL-09` (Tambah, Kurangi, Hapus Keranjang) |
| **`pesanan/`** | Tabel `pesanan` & `detail_pesanan` | `PPL-10`, `PPL-11`, `PPL-14`, `PPL-15`, `PPL-16`, `PPL-17` (Checkout, Status, Restock, Batal) |
| **`ongkir/`** | **API RajaOngkir Sandbox** | `PPL-12` (Cek Lokasi & Hitung Ongkos Kirim Otomatis) |
| **`pembayaran/`** | **API Midtrans Sandbox** | `PPL-13` (Pembayaran COD & QRIS Midtrans) |
| **`warung/`** | Tabel `pengaturan_warung` | `PPL-08`, `PPL-18` (Status Buka/Tutup Warung & Chat WA) |
| **`laporan/`** | Komputasional (*Scoring Sederhana*) | `PPL-19`, `PPL-20` (5 Barang Terpopuler & 5 Barang Jarang Dibeli) |
