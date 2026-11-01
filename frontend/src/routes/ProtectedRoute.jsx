import { Navigate } from 'react-router-dom'
import { getSession } from '../services/auth.js'

// Belum login -> ke /login.
// Login tapi role tidak termasuk `roles` -> kembali ke Beranda.
// Contoh: <ProtectedRoute roles={['penjual']}><Admin /></ProtectedRoute>
export default function ProtectedRoute({ children, roles }) {
  const session = getSession()
  if (!session) return <Navigate to="/login" replace />
  if (roles && !roles.includes(session.role)) return <Navigate to="/" replace />
  return children
}
