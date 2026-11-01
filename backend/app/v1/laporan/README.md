# Folder `api/laporan/`

Folder ini berisi endpoint PHP Native untuk **Komponen Komputasional Sederhana (Scoring Sederhana)** pada dashboard Penjual.

- **Tabel Database Terkait:** `barang`, `detail_pesanan`, dan `pesanan`
- **User Story Terkait:**
  - `PPL-19`: Daftar **5 Barang Terpopuler** berdasarkan total unit terjual tertinggi (`SUM(jumlah_beli)`) dari pesanan yang berstatus `Sudah Selesai`.
  - `PPL-20`: Daftar **5 Barang Jarang Dibeli** berdasarkan total unit terjual terendah (termasuk barang yang masih `0` unit terjual).
