// Menyimpan data pengguna yang sedang login di localStorage.
// Login yang sebenarnya dipegang backend lewat cookie sesi PHP (PHPSESSID),
// jadi ini hanya salinan untuk tampilan (nama & role) tanpa harus tanya server
// setiap kali halaman berpindah.

const SESSION_KEY = 'session'

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY))
  } catch {
    return null
  }
}

export function saveSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY)
}
