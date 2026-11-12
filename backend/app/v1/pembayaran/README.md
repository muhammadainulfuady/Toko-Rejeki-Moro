# Folder `api/pembayaran/`

Folder ini berisi endpoint PHP Native untuk integrasi **API Pembayaran (Midtrans Sandbox)** dan pengelolaan status pembayaran pesanan.

- **Tabel Database Terkait:** `pesanan` (`id_pesanan`, `total_tagihan`, `metode_pembayaran` [`COD` / `QRIS`], `status_pembayaran` [`Belum dibayar` / `Dibayar`])
- **User Story Terkait:**
  - `PPL-13`: Pilihan Metode Pembayaran (Bayar di Tempat / COD atau QRIS via Midtrans Sandbox) hingga status pembayaran otomatis berubah menjadi `Dibayar`.

## Konfigurasi Midtrans Sandbox

`backend/.env.example` sudah mencantumkan variabel Midtrans. Isi nilai sandbox milik Anda di `backend/.env` lokal:

```env
MIDTRANS_IS_PRODUCTION=false
MIDTRANS_MERCHANT_ID=isi_merchant_id_midtrans
MIDTRANS_CLIENT_KEY=SB-Mid-client-xxxxxxxxxxxx
MIDTRANS_SERVER_KEY=SB-Mid-server-xxxxxxxxxxxx
MIDTRANS_SNAP_URL=https://app.sandbox.midtrans.com/snap/v1/transactions
```

Jangan commit `.env` atau membagikan server key. `MIDTRANS_SERVER_KEY` digunakan oleh backend untuk membuat Snap token dan memverifikasi webhook; client key dipakai frontend Midtrans Snap.

## Endpoint

### `POST /app/v1/pembayaran/checkout`

Memerlukan sesi pengguna dengan peran Pembeli. Body JSON:

```json
{
  "id_pesanan": 1,
  "total_tagihan": 25000,
  "metode_pembayaran": "QRIS"
}
```

Nilai pesanan diverifikasi terhadap database. Untuk COD, endpoint mengembalikan response sukses standar. Untuk QRIS, data sukses menyertakan `snap_token`, `redirect_url`, dan `order_id` yang dapat digunakan frontend untuk membuka Midtrans Snap popup atau redirect.

### `POST /app/v1/pembayaran/webhook`

Daftarkan URL ini di konfigurasi notifikasi Midtrans Sandbox. Endpoint memverifikasi `signature_key` sebelum memperbarui status pesanan:
- `settlement` / `capture`: status pembayaran menjadi `Dibayar` dan status pesanan menjadi `Sedang Diproses`.
- `expire` / `cancel`: status pesanan menjadi `Dibatalkan` dan sistem secara otomatis mengembalikan (*restore*) stok barang ke tabel `barang` secara aman (transaksional & idempoten).
