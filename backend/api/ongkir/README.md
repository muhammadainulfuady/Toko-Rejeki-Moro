# Folder `api/ongkir/`

Folder ini berisi endpoint PHP Native untuk integrasi **API Pengiriman (RajaOngkir Sandbox)** guna mencari kota/kecamatan tujuan dan menghitung biaya ongkos kirim secara otomatis saat checkout.

- **Tabel Database Terkait:**
  - `pengaturan_warung` (`lokasi_asal_id`, `lokasi_asal_nama` sebagai `origin`)
  - `barang` (`berat_gram` untuk menghitung total parameter `weight`)
  - `pesanan` (`lokasi_tujuan_id`, `lokasi_tujuan_nama`, `kurir`, `ongkos_kirim`)
- **User Story Terkait:**
  - `PPL-12`: Perhitungan Ongkos Kirim Otomatis menggunakan API Pengiriman (Mode Sandbox).
