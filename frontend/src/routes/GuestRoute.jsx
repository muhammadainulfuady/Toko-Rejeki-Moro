import { Navigate } from 'react-router-dom'
import { getSession } from '../services/auth.js' // Sesuaikan path jika berbeda

export default function GuestRoute({ children }) {
  const isAuth = getSession()

  // Jika user sudah memiliki sesi (sudah login), langsung lempar ke Beranda
  if (isAuth) {
    return <Navigate to="/" replace />
  }

  // Jika belum login, izinkan merender komponen di dalamnya (Login/Register)
  return children
}