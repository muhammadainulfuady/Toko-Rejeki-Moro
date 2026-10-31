# 📖 Folder `docs/`

Folder ini berisi dokumentasi spesifikasi REST API Backend:
- `api-spec.json` — Spesifikasi endpoint API dalam format OpenAPI 3.0 (Swagger JSON).
- `index.html` — Halaman tampilan interaktif **Swagger UI** untuk membaca dan menguji `api-spec.json` melalui browser.

## Cara Membuka Swagger UI
Jalankan server PHP dari folder `backend/docs`:
```bash
php -S localhost:8000 -t backend/docs
```
Lalu buka **`http://localhost:8000`** di browser.
