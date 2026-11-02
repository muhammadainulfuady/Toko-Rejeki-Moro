# Modul Barang (`app/v1/barang/`)

Modul ini menyediakan endpoint daftar barang aktif serta fungsi ubah dan soft-delete barang.

- **Tabel:** `barang` (`id_barang`, `id_kategori`, `nama_barang`, `harga`, `stok`, `berat_gram`, `foto_barang`, `status_aktif`)
- **Foto:** disimpan di `backend/uploads/barang/`; format yang diterima JPG, PNG, atau WEBP dengan ukuran maksimum 5 MB.
- **Otorisasi:** endpoint ubah dan hapus memerlukan sesi PHP aktif dengan `$_SESSION['user']['peran'] === 'Penjual'`.
- **Soft-delete:** endpoint hapus hanya mengubah `status_aktif` menjadi `0`; baris dan foto tetap disimpan agar relasi transaksi historis tidak terputus.

## Endpoint

| Method | URL | Keterangan |
|---|---|---|
| `GET` | `/app/v1/barang/daftar` | Mengambil barang dengan `status_aktif = 1` beserta nama kategorinya. |
| `PUT` | `/app/v1/barang/ubah` | Mengubah `id_barang`, `nama_barang`, `id_kategori`, `harga`, dan foto opsional. |
| `DELETE` | `/app/v1/barang/hapus` | Soft-delete barang berdasarkan `id_barang`. |

### Request ubah foto

Kirim `PUT /app/v1/barang/ubah` dengan `Content-Type: multipart/form-data`. PHP tidak mengisi `$_FILES` untuk request PUT pada banyak versi, sehingga endpoint membaca body mentah `php://input` dan mem-parsenya tanpa library tambahan. Field wajib: `id_barang`, `nama_barang`, `id_kategori`, dan `harga`; field file opsional bernama `foto_barang`. Bila foto diganti, file lama dihapus setelah perubahan database berhasil.

Tanpa mengganti foto, request dapat memakai `Content-Type: application/json` dengan field yang sama kecuali `foto_barang`.

### Request hapus

Kirim `DELETE /app/v1/barang/hapus` dengan JSON:

```json
{
  "id_barang": 1
}
```

Kategori untuk pilihan edit tersedia melalui `GET /app/v1/kategori/daftar`.
