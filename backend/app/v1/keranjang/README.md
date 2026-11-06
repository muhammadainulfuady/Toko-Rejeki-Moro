# Modul Keranjang Belanja

Modul ini menyediakan endpoint PHP Native untuk keranjang Pembeli. Semua endpoint
memerlukan sesi login dengan role `Pembeli`; `id_pengguna` selalu diambil dari
`$_SESSION['user']['id_pengguna']`, bukan dari request.

Tabel `keranjang` tidak diubah. Harga barang, ketersediaan, subtotal item, dan
total subtotal dihitung dari JOIN ke tabel `barang`; subtotal tidak disimpan.

## Endpoint

| Method | Route | Handler | Fungsi |
| --- | --- | --- | --- |
| GET | `/app/v1/keranjang/daftar` | `list.php` | Menampilkan item dan subtotal |
| POST | `/app/v1/keranjang/tambah` | `add.php` | Menambahkan jumlah barang |
| PUT | `/app/v1/keranjang/ubah` | `update.php` | Menetapkan jumlah akhir |
| DELETE | `/app/v1/keranjang/hapus` | `delete.php` | Menghapus item milik Pembeli |

Semua request mutasi menerima JSON dengan `id_barang`. POST menerima `jumlah`
opsional (default `1`) dan menambahkannya ke jumlah yang sudah ada. PUT juga
menerima `jumlah`, tetapi menetapkannya sebagai jumlah akhir. Jumlah harus
bilangan bulat minimal `1`.

Penambahan jumlah ditolak jika barang tidak aktif atau jumlah akhir melebihi
stok. Pengurangan jumlah tetap diizinkan walaupun barang sudah tidak aktif atau
stoknya turun. Barang yang tidak tersedia tetap muncul di daftar dengan
`tersedia: false`, sehingga Pembeli dapat mengurangi atau menghapusnya.

Response GET memiliki bentuk:

```json
{
  "status": "OK",
  "code": 200,
  "message": "Daftar keranjang berhasil diambil",
  "data": {
    "items": [
      {
        "id_barang": 1,
        "nama_barang": "Beras Pulen 5 Kg",
        "harga": 72000,
        "jumlah": 2,
        "stok": 8,
        "foto_barang": "uploads/barang/beras.jpg",
        "tersedia": true,
        "subtotal": 144000
      }
    ],
    "total_subtotal": 144000
  }
}
```
