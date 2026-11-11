import { clearSession } from './session.js'

// Alamat dasar API. Default memakai alamat relatif supaya lewat proxy Vite
// (lihat vite.config.js), sehingga cookie sesi backend ikut terkirim tanpa
// masalah CORS. Untuk deploy, isi VITE_API_URL di file .env frontend.
const BASE = import.meta.env.VITE_API_URL ?? '/app/v1'

// Semua endpoint backend membalas dengan bentuk yang sama:
// { status: 'OK' | 'error', code, message, data }
// Fungsi ini mengembalikan `data` kalau sukses, dan melempar Error(message)
// kalau gagal, jadi di halaman cukup pakai try/catch.
export async function api(path, { method = 'GET', body, headers: customHeaders } = {}) {
  let res
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData
  const headers = isFormData
    ? { ...customHeaders }
    : { ...(body ? { 'Content-Type': 'application/json' } : {}), ...customHeaders }
  const payload = isFormData ? body : (body ? JSON.stringify(body) : undefined)

  try {
    res = await fetch(BASE + path, {
      method,
      credentials: 'include', // kirim cookie sesi PHP
      headers: Object.keys(headers).length > 0 ? headers : undefined,
      body: payload,
    })
  } catch {
    throw new Error('Tidak bisa terhubung ke server. Pastikan backend sudah berjalan.')
  }

  // ✅ MENJADI KODE INI:
  let json = null
  try {
    const rawText = await res.text()
    try {
      json = JSON.parse(rawText)
    } catch {
      // Jika PHP 8.5 mencetak Warning/Deprecated di atas JSON, ambil mulai dari '{' pertama
      const start = rawText.indexOf('{')
      const end = rawText.lastIndexOf('}')
      if (start !== -1 && end !== -1 && end > start) {
        json = JSON.parse(rawText.slice(start, end + 1))
      }
    }
  } catch {
    // bukan JSON
  }

  if (!json) {
    throw new Error(
      res.status >= 500
        ? 'Server backend tidak merespons. Pastikan backend sudah berjalan.'
        : `Respons server tidak valid (HTTP ${res.status})`,
    )
  }

  if (json.status !== 'OK') {
    // Sesi habis di endpoint biasa -> bersihkan data login dan kembali ke halaman login
    if (res.status === 401 && !path.startsWith('/auth/')) {
      clearSession()
      window.location.assign('/login')
    }
    const err = new Error(json.message || 'Terjadi kesalahan')
    err.status = res.status
    throw err
  }

  return json.data
}
