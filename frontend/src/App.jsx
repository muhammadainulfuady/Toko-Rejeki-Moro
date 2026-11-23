import { useEffect, lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'

// Route-level code splitting via React.lazy
const Login = lazy(() => import('./pages/Login.jsx'))
const Register = lazy(() => import('./pages/Register.jsx'))
const Beranda = lazy(() => import('./pages/Beranda.jsx'))
const Admin = lazy(() => import('./pages/Admin.jsx'))
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'))
const TambahBarang = lazy(() => import('./pages/TambahBarang.jsx'))
const KelolaStok = lazy(() => import('./pages/KelolaStok.jsx'))
const Cart = lazy(() => import('./pages/Cart.jsx'))
const Checkout = lazy(() => import('./pages/Checkout.jsx'))
const PaymentSuccess = lazy(() => import('./pages/PaymentSuccess.jsx'))
const KelolaPesanan = lazy(() => import('./pages/KelolaPesanan.jsx'))
const DetailPesanan = lazy(() => import('./pages/DetailPesanan.jsx'))
const PesananSaya = lazy(() => import('./pages/PesananSaya.jsx'))
const DetailPesananSaya = lazy(() => import('./pages/DetailPesananSaya.jsx'))

import ProtectedRoute from './routes/ProtectedRoute.jsx'
import GuestRoute from './routes/GuestRoute.jsx'
import { checkSession, getSession } from './services/auth.js'
import { clearSession } from './services/session.js'

function PageLoader() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh',
      gap: '12px',
      color: '#6b4a3a'
    }}>
      <div style={{
        width: '36px',
        height: '36px',
        border: '3px solid #f0dccf',
        borderTopColor: '#6b4a3a',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite'
      }} />
      <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      <span style={{ fontSize: '14px', fontWeight: 500 }}>Memuat...</span>
    </div>
  )
}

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
    <Suspense fallback={<PageLoader />}>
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
        <Route path="/" element={<Beranda />} />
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
          path="/daftar-barang"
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
    </Suspense>
  )
}
