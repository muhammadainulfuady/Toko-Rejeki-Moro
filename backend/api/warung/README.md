# Folder `api/warung/`

Folder ini berisi endpoint PHP Native untuk mengelola profil operasional warung, status buka/tutup warung, serta nomor WhatsApp warung untuk fitur chat langsung.

- **Tabel Database:** `pengaturan_warung` (`id_pengaturan_warung`, `status_buka`, `no_whatsapp_warung`, `lokasi_asal_id`, `lokasi_asal_nama`)
- **User Story Terkait:**
  - `PPL-08`: Toggle Status Buka/Tutup Warung di dashboard Penjual & informasi banner di halaman Pembeli.
  - `PPL-18`: Komunikasi Pembeli ke Penjual via tautan WhatsApp (`wa.me`).
