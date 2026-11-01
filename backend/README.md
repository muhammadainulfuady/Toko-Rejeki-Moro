# Backend — Toko Rejeki Moro (PHP Native Basic)

Folder `backend/` menyimpan seluruh kode sisi server menggunakan **PHP Native** dengan arsitektur **Modular Basic** (mengembalikan data dalam format **JSON** untuk dikonsumsi oleh Frontend).

---

## Konfigurasi Standar
- **Base API URL:** `http://localhost/TokoRejekiMoro/backend/app/v1`
- **Format Response Konsisten:**
  - Sukses: `{"status": "OK", "code": 200, "message": "...", "data": {...}}`
  - Gagal: `{"status": "error", "code": 400, "message": "...", "data": null}`

---

## Struktur Folder `backend/`

```text
backend/
├── .env                    # Konfigurasi lokal (DB, RajaOngkir, Midtrans) - Diabaikan oleh Git (.gitignore)
├── .env.example            # Template konfigurasi environment untuk anggota tim
├── config/                 # Koneksi database MySQL & pembaca variabel .env
├── database/               # File SQL utama (TokoRejekiMoro.sql)
├── docs/                   # Dokumentasi API Contract interaktif (Swagger UI)
├── helpers/                # Fungsi bantuan (response JSON terstandar, validasi session, cURL)
├── uploads/                # Penyimpanan file media/gambar yang di-upload
│   └── barang/             # Foto produk/barang (PPL-02, PPL-03)
└── app/
    └── v1/                 # Endpoint API JSON Versi 1 (Base: APP_URL)
        ├── auth/           # Registrasi, Login, Logout (Tabel: pengguna | PPL-01)
        ├── kategori/       # Kelola & filter kategori (Tabel: kategori | PPL-02, PPL-05)
        ├── barang/         # CRUD barang, stok, pencarian (Tabel: barang | PPL-02 s/d PPL-07)
        ├── keranjang/      # Keranjang belanja pembeli (Tabel: keranjang | PPL-09)
        ├── pesanan/        # Checkout, daftar pesanan, status, restock (Tabel: pesanan & detail_pesanan | PPL-10, 11, 14, 15, 16, 17)
        ├── ongkir/         # Cek lokasi & tarif RajaOngkir Sandbox (PPL-12)
        ├── pembayaran/     # Pembayaran QRIS Midtrans Sandbox & COD (PPL-13)
        ├── warung/         # Status buka/tutup warung & nomor WhatsApp (Tabel: pengaturan_warung | PPL-08, PPL-18)
        └── laporan/        # Komputasional Scoring Sederhana: 5 Barang Terpopuler & Jarang Dibeli (PPL-19, PPL-20)
```
