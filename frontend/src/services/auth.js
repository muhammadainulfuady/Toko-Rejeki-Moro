// DATA DUMMY SEMENTARA.
// Backend (fungsi auth & role) dikerjakan orang lain. Selama API belum siap,
// akun disimpan di localStorage browser. Nanti cukup ganti isi fungsi
// register() dan login() dengan fetch ke API asli. Bentuk datanya dibuat
// sama dengan yang diharapkan dari API: { token, role, nama }.

const USERS_KEY = 'dummy_users'
const SESSION_KEY = 'session'

// Akun penjual contoh untuk mencoba tampilan admin.
const SEED_USERS = [
  { nama: 'Admin Toko', wa: '080000000000', password: 'admin12345', role: 'penjual' },
]

function readUsers() {
  try {
    const saved = JSON.parse(localStorage.getItem(USERS_KEY))
    return Array.isArray(saved) ? saved : SEED_USERS
  } catch {
    return SEED_USERS
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

const wait = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms))

export async function register({ nama, wa, password }) {
  await wait()
  const users = readUsers()
  if (users.some((u) => u.wa === wa)) {
    throw new Error('Nomor WhatsApp sudah terdaftar')
  }
  // Pendaftar baru selalu Pembeli. Role Penjual tidak bisa dipilih dari form.
  writeUsers([...users, { nama, wa, password, role: 'pembeli' }])
  return { nama, role: 'pembeli' }
}

export async function login({ wa, password }) {
  await wait()
  const user = readUsers().find((u) => u.wa === wa && u.password === password)
  if (!user) {
    throw new Error('Nomor WhatsApp atau kata sandi salah')
  }
  const session = { token: `dummy-token-${Date.now()}`, role: user.role, nama: user.nama }
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY))
  } catch {
    return null
  }
}

export function logout() {
  localStorage.removeItem(SESSION_KEY)
}
