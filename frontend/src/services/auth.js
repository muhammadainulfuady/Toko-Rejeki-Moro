import { api } from './api.js'
import { clearSession, getSession, saveSession } from './session.js'

// Tetap diekspor dari sini supaya import lama (Navbar, ProtectedRoute) tidak berubah.
export { getSession }

// Backend menyimpan peran sebagai 'Penjual' / 'Pembeli'.
// Frontend memakai huruf kecil ('penjual' / 'pembeli') di ProtectedRoute dan Navbar.
const toRole = (peran) => String(peran).toLowerCase()

// POST /auth/register  (backend membaca: nama, no_whatsapp, password)
export async function register({ nama, wa, password }) {
  const data = await api('/auth/register', {
    method: 'POST',
    body: { nama, no_whatsapp: wa, password },
  })
  // Pendaftar baru selalu Pembeli. Peran Penjual tidak bisa dipilih dari form.
  return { nama: data.nama, role: toRole(data.peran) }
}

// POST /auth/login  (backend membaca: no_whatsapp, password)
export async function login({ wa, password }) {
  const data = await api('/auth/login', {
    method: 'POST',
    body: { no_whatsapp: wa, password },
  })
  const session = {
    id: data.id_pengguna,
    nama: data.nama,
    wa: data.no_whatsapp,
    role: toRole(data.peran),
  }
  saveSession(session)
  return session
}

// POST /auth/logout  (menghapus sesi di backend, lalu data login di browser)
export async function logout() {
  try {
    await api('/auth/logout', { method: 'POST' })
  } catch {
    // Kalau backend tidak terjangkau, tetap keluarkan pengguna dari sisi browser.
  } finally {
    clearSession()
  }
}

// GET /auth/me  (cek apakah sesi di backend masih aktif)
export async function checkSession() {
  const data = await api('/auth/me')
  const session = {
    id: data.id_pengguna,
    nama: data.nama,
    wa: data.no_whatsapp,
    role: toRole(data.peran),
  }
  saveSession(session)
  return session
}
