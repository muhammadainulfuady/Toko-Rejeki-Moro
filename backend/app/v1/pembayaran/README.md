# Folder `api/pembayaran/`

Folder ini berisi endpoint PHP Native untuk integrasi **API Pembayaran (Midtrans Sandbox)** dan pengelolaan status pembayaran pesanan.

- **Tabel Database Terkait:** `pesanan` (`id_pesanan`, `total_tagihan`, `metode_pembayaran` [`COD` / `QRIS`], `status_pembayaran` [`Belum dibayar` / `Dibayar`])
- **User Story Terkait:**
  - `PPL-13`: Pilihan Metode Pembayaran (Bayar di Tempat / COD atau QRIS via Midtrans Sandbox) hingga status pembayaran otomatis berubah menjadi `Dibayar`.
