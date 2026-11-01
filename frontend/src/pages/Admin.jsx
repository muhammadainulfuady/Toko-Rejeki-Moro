import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import '../styles/layout.css'

// PLACEHOLDER dashboard Penjual. Dipakai untuk menguji pembatasan role:
// hanya akun Penjual yang bisa membuka /admin.
export default function Admin() {
  return (
    <div className="page">
      <Navbar />
      <main className="container" style={{ paddingTop: 32 }}>
        <h1>Dashboard Penjual</h1>
        <p>Halaman ini hanya bisa dibuka oleh role Penjual.</p>
      </main>
      <Footer />
    </div>
  )
}
