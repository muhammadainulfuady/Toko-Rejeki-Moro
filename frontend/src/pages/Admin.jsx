import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import '../styles/layout.css'

export default function Admin() {
  return (
    <div className="page">
      <Navbar showSearch={false} />
      <main className="container" style={{ paddingTop: 32 }}>
        <h1>Dashboard Penjual</h1>
        <p>Halaman ini hanya bisa dibuka oleh role Penjual.</p>
        <div style={{ marginTop: 24 }}>
          <Link
            to="/tambah-barang"
            style={{
              display: 'inline-block',
              padding: '10px 20px',
              backgroundColor: '#c62828',
              color: '#ffffff',
              textDecoration: 'none',
              borderRadius: '8px',
              fontWeight: 600,
            }}
          >
            + Tambah Barang Baru
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  )
}
