# Folder `api/keranjang/`

Folder ini berisi endpoint PHP Native untuk mengelola keranjang belanja Pembeli sebelum proses checkout.

- **Tabel Database:** `keranjang` (`id_keranjang`, `id_pengguna`, `id_barang`, `jumlah`)
- **User Story Terkait:**
  - `PPL-09`: Keranjang Belanja (Tambah barang ke keranjang, tambah/kurangi kuantitas dengan batas maksimal `barang.stok`, hapus item dari keranjang, dan tampilkan daftar keranjang).
