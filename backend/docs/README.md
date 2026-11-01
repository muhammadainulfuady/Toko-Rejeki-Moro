# 📖 Folder `docs/`

Folder ini berisi dokumentasi spesifikasi REST API Backend:
- `api-spec.json` — Spesifikasi endpoint API dalam format OpenAPI 3.0 (Swagger JSON).
- `index.html` — Halaman tampilan interaktif **Swagger UI** untuk membaca dan menguji endpoint melalui browser.

---

## Cara Menjalankan & Menguji API

1. Jalankan server lokal dari folder `backend`:
   ```powershell
   php -S localhost:8000 index.php
   ```
2. Cukup buka di browser:
   ```text
   http://localhost:8000/
   ```
   *(Otomatis langsung redirect ke halaman dokumentasi interaktif Swagger UI)*.
