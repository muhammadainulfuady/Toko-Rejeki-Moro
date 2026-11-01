# Folder `api/barang/`

Folder ini berisi endpoint PHP Native untuk pengelolaan data produk/barang, stok, katalog, dan pencarian barang.

- **Tabel Database:** `barang` (`id_barang`, `id_kategori`, `nama_barang`, `deskripsi`, `harga`, `stok`, `berat_gram`, `foto_barang`, `status_aktif`)
- **User Story Terkait:**
  - `PPL-02`: Tambah Barang Baru
  - `PPL-03`: Ubah & Hapus Data Barang (Soft-delete via `status_aktif`)
  - `PPL-04`: Kelola Stok Barang
  - `PPL-05`: Katalog Barang per Kategori
  - `PPL-06`: Pencarian Barang berdasarkan Nama
  - `PPL-07`: Penanda Stok Habis (`stok = 0`)
