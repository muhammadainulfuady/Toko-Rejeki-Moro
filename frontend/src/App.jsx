import { useEffect } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Beranda from './pages/Beranda.jsx'
import Admin from './pages/Admin.jsx'
import Dashboard from './pages/Dashboard.jsx'
import TambahBarang from './pages/TambahBarang.jsx'
import KelolaStok from './pages/KelolaStok.jsx'
import Cart from './pages/Cart.jsx'
import Checkout from './pages/Checkout.jsx'
import PaymentSuccess from './pages/PaymentSuccess.jsx'
import KelolaPesanan from './pages/KelolaPesanan.jsx'
import DetailPesanan from './pages/DetailPesanan.jsx'
import PesananSaya from './pages/PesananSaya.jsx'
import DetailPesananSaya from './pages/DetailPesananSaya.jsx'
import ProtectedRoute from './routes/ProtectedRoute.jsx'
import GuestRoute from './routes/GuestRoute.jsx'
import { checkSession, getSession } from './services/auth.js'
import { clearSession } from './services/session.js'

export default function App() {
  const navigate = useNavigate()

  // Saat aplikasi dibuka, cocokkan data login di browser dengan sesi di backend.
  // Kalau sesi di backend sudah habis, paksa login ulang.
  useEffect(() => {
    if (!getSession()) return
    checkSession().catch((err) => {
      if (err.status === 401) {
        clearSession()
        navigate('/login', { replace: true })
      }
    })
  }, [navigate])

  return (
    <Routes>
      <Route
        path="/login"
        element={
          <GuestRoute>
            <Login />
          </GuestRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestRoute>
            <Register />
          </GuestRoute>
        }
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Beranda />
          </ProtectedRoute>
        }
      />
      <Route
        path="/keranjang"
        element={
          <ProtectedRoute roles={['pembeli']}>
            <Cart />
          </ProtectedRoute>
        }
      />
      <Route
        path="/checkout"
        element={
          <ProtectedRoute roles={['pembeli']}>
            <Checkout />
          </ProtectedRoute>
        }
      />
      <Route
        path="/pembayaran-berhasil"
        element={
          <ProtectedRoute roles={['pembeli']}>
            <PaymentSuccess />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['penjual']}>
            <Admin />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute roles={['penjual']}>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/dashboard"
        element={<Navigate to="/dashboard" replace />}
      />

      <Route
        path="/kelola-stok"
        element={
          <ProtectedRoute roles={['penjual']}>
            <KelolaStok />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/kelola-stok"
        element={
          <ProtectedRoute roles={['penjual']}>
            <KelolaStok />
          </ProtectedRoute>
        }
      />

      <Route
        path="/kelola-pesanan"
        element={
          <ProtectedRoute roles={['penjual']}>
            <KelolaPesanan />
          </ProtectedRoute>
        }
      />

      <Route
        path="/kelola-pesanan/:id"
        element={
          <ProtectedRoute roles={['penjual']}>
            <DetailPesanan />
          </ProtectedRoute>
        }
      />

      <Route
        path="/pesanan-saya"
        element={
          <ProtectedRoute roles={['pembeli']}>
            <PesananSaya />
          </ProtectedRoute>
        }
      />

      <Route
        path="/pesanan-saya/:id"
        element={
          <ProtectedRoute roles={['pembeli']}>
            <DetailPesananSaya />
          </ProtectedRoute>
        }
      />

      <Route
        path="/tambah-barang"
        element={
          <ProtectedRoute roles={['penjual']}>
            <TambahBarang />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
