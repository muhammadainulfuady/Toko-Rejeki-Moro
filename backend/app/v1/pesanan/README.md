# Folder `api/pesanan/`

Folder ini berisi endpoint PHP Native untuk pemrosesan checkout, daftar pesanan masuk, perubahan status pesanan, pengurangan/pengembalian stok otomatis, dan notifikasi pembatalan.

- **Tabel Database:** `pesanan` & `detail_pesanan`
- **User Story Terkait:**
  - `PPL-10`: Catatan Pesanan saat checkout (`catatan_pesanan`)
  - `PPL-11`: Identitas Pemesan otomatis dari akun (`id_pengguna` JOIN `pengguna`)
  - `PPL-14`: Pengurangan stok otomatis saat checkout & restock otomatis saat pesanan dibatalkan
  - `PPL-15`: Daftar Pesanan Masuk & detail rinciannya diurutkan dari yang terbaru (`waktu_pesan DESC`)
  - `PPL-16`: Pengelolaan 4 Status Pesanan (`Masuk Antrean`, `Sedang Diproses`, `Sudah Selesai`, `Dibatalkan`)
  - `PPL-17`: Informasi/Notifikasi Pembatalan Pesanan untuk Pembeli
