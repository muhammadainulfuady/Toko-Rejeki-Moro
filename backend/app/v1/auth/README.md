# API Contract: Modul Auth (`PPL-01` — Issue #5)

Modul ini menangani proses **Registrasi**, **Login**, **Cek Sesi (Role/Peran)**, dan **Logout** berdasarkan tabel `pengguna` pada `TokoRejekiMoro.sql`.

---

## Standar Format Response JSON (Konsisten di Seluruh API)
Setiap endpoint wajib mengembalikan **4 properti utama** berikut secara konsisten:
- **`status`**: `"OK"` (jika berhasil) atau `"error"` (jika gagal)
- **`code`**: Kode HTTP (`200`, `201`, `400`, `401`, `404`, `409`, `500`)
- **`message`**: Pesan keterangan sukses atau alasan error
- **`data`**: Objek/array data saat berhasil, dan wajib **`null`** jika terjadi `error`

---

## Daftar Endpoint (`api/auth/`)

### 1. Registrasi Pengguna Baru
- **Endpoint:** `POST /api/auth/register.php`
- **Request Body:**
  ```json
  {
    "nama": "Budi Santoso",
    "no_whatsapp": "081234567890",
    "password": "rahasia123"
  }
  ```
- **Response Sukses (`201`):**
  ```json
  {
    "status": "OK",
    "code": 201,
    "message": "Registrasi berhasil, silakan login",
    "data": {
      "id_pengguna": 2,
      "nama": "Budi Santoso",
      "no_whatsapp": "081234567890",
      "peran": "Pembeli"
    }
  }
  ```
- **Response Error (`400` — Input Kosong):**
  ```json
  {
    "status": "error",
    "code": 400,
    "message": "Nama, nomor WhatsApp, dan password wajib diisi",
    "data": null
  }
  ```
- **Response Error (`409` — Nomor WA Sudah Terdaftar):**
  ```json
  {
    "status": "error",
    "code": 409,
    "message": "Nomor WhatsApp sudah terdaftar",
    "data": null
  }
  ```
- **Response Error (`500` — Server Error):**
  ```json
  {
    "status": "error",
    "code": 500,
    "message": "Terjadi kesalahan pada server",
    "data": null
  }
  ```

---

### 2. Login Pengguna (Penjual & Pembeli)
- **Endpoint:** `POST /api/auth/login.php`
- **Request Body:**
  ```json
  {
    "no_whatsapp": "081234567890",
    "password": "rahasia123"
  }
  ```
- **Response Sukses (`200`):**
  ```json
  {
    "status": "OK",
    "code": 200,
    "message": "Login berhasil",
    "data": {
      "id_pengguna": 2,
      "nama": "Budi Santoso",
      "no_whatsapp": "081234567890",
      "peran": "Pembeli"
    }
  }
  ```
- **Response Error (`404` — Akun Tidak Terdaftar):**
  ```json
  {
    "status": "error",
    "code": 404,
    "message": "Nomor WhatsApp tidak terdaftar",
    "data": null
  }
  ```
- **Response Error (`401` — Password Salah):**
  ```json
  {
    "status": "error",
    "code": 401,
    "message": "Password yang Anda masukkan salah",
    "data": null
  }
  ```

---

### 3. Cek Sesi Pengguna Aktif
- **Endpoint:** `GET /api/auth/me.php`
- **Response Sukses (`200`):**
  ```json
  {
    "status": "OK",
    "code": 200,
    "message": "Sesi pengguna aktif",
    "data": {
      "id_pengguna": 2,
      "nama": "Budi Santoso",
      "no_whatsapp": "081234567890",
      "peran": "Pembeli"
    }
  }
  ```
- **Response Error (`401` — Belum Login):**
  ```json
  {
    "status": "error",
    "code": 401,
    "message": "Belum login, silakan login terlebih dahulu",
    "data": null
  }
  ```

---

### 4. Logout Pengguna
- **Endpoint:** `POST /api/auth/logout.php`
- **Response Sukses (`200`):**
  ```json
  {
    "status": "OK",
    "code": 200,
    "message": "Logout berhasil",
    "data": null
  }
  ```
