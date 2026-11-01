import { Link, NavLink, useNavigate } from 'react-router-dom'
import { getSession, logout } from '../services/auth.js'
import { CartIcon, UserIcon } from './icons.jsx'
import '../styles/layout.css'

// search / onSearchChange dikirim dari halaman yang punya daftar barang (Beranda).
// Di halaman lain kolom pencarian tetap tampil tetapi belum memfilter apa pun.
export default function Navbar({ search = '', onSearchChange, cartCount = 0 }) {
  const navigate = useNavigate()
  const session = getSession()
  const isSeller = session?.role === 'penjual'

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  const linkClass = ({ isActive }) =>
    'navbar__link' + (isActive ? ' navbar__link--active' : '')

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand">
          <img src="/logo.png" alt="Toko Rejeki Moro" />
        </Link>

        <nav className="navbar__links" aria-label="Menu utama">
          <NavLink to="/" end className={linkClass}>Beranda</NavLink>
          <a className="navbar__link" href="/#daftar-barang">Daftar Barang</a>
          {/* Tidak ada di desain: tautan dashboard khusus Penjual */}
          {isSeller && <NavLink to="/admin" className={linkClass}>Dashboard</NavLink>}
        </nav>

        <div className="navbar__search">
          <input
            type="search"
            placeholder="Cari barang..."
            aria-label="Cari barang"
            value={search}
            onChange={(e) => onSearchChange?.(e.target.value)}
          />
        </div>

        <div className="navbar__actions">
          {!isSeller && (
            <button type="button" className="icon-btn" aria-label={`Keranjang, ${cartCount} barang`}>
              <CartIcon />
              {cartCount > 0 && <span className="icon-btn__badge">{cartCount}</span>}
            </button>
          )}
          <span className="navbar__user">{session?.nama ?? 'Tamu'}</span>
          <span className="avatar"><UserIcon /></span>
          <button type="button" className="outline-btn" onClick={handleLogout}>Keluar</button>
        </div>
      </div>
    </header>
  )
}
