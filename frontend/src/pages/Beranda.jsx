import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import HeroSection from '../components/HeroSection.jsx'
import CategoryTabs from '../components/CategoryTabs.jsx'
import ProductCard from '../components/ProductCard.jsx'
import WarungClosedBanner from '../components/WarungClosedBanner.jsx'
import { CATEGORIES, getCategories, getProducts } from '../services/products.js'
import { addCartItem, getCart, getCartCount } from '../services/cart.js'
import { Link, useNavigate } from 'react-router-dom'  
import { getSession, logout } from '../services/auth.js'  
import { useWarungStatus } from '../services/warung.js'
import WhatsAppButton from "../components/WhatsAppButton";

 
const modalStyles = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.45)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 1000, padding: 16,
  },
  box: {
    background: '#fff', borderRadius: 12, padding: '24px 24px 20px',
    width: '100%', maxWidth: 380, textAlign: 'center',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)', color: '#3b1a0f',
  },
  title: { margin: '0 0 8px', fontSize: 20, color: '#3b1a0f', fontWeight: 700 },
  text: { margin: '0 0 20px', color: '#6b6b6b', fontSize: 14 },
  actions: { display: 'flex', gap: 12, justifyContent: 'center' },
  cancel: {
    height: 40, padding: '0 18px', border: '1px solid #ddd', borderRadius: 8,
    background: '#fff', color: '#3b1a0f', fontWeight: 600, cursor: 'pointer',
  },
  confirm: {
    height: 40, padding: '0 18px', border: 'none', borderRadius: 8,
    background: '#c62828', color: '#fff', fontWeight: 600, cursor: 'pointer',
  },
}

export default function Beranda() {
  const navigate = useNavigate() // BARU
  const session = getSession()
  const isSeller = session?.role === 'penjual'
  const isLoggedIn = Boolean(session)
  const [isOpen] = useWarungStatus()

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false) // BARU
  const [loggingOut, setLoggingOut] = useState(false) // BARU

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState(CATEGORIES)
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('Semua')
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState({ items: [], totalSubtotal: 0 })
  const [cartError, setCartError] = useState('')
  const [cartActionError, setCartActionError] = useState('')
  const [addingProductId, setAddingProductId] = useState(null)

  useEffect(() => {
    let active = true

    Promise.all([getProducts(), getCategories()])
      .then(([prodData, katData]) => {
        if (!active) return
        setProducts(prodData)
        setCategories(katData)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true

    if (isLoggedIn && !isSeller) {
      getCart()
        .then((cartData) => {
          if (active) setCart(cartData)
        })
        .catch((error) => {
          if (active) setCartError(error.message)
        })
    }

    return () => {
      active = false
    }
  }, [isLoggedIn, isSeller])

  const keyword = search.trim().toLowerCase()
  const visible = products.filter(
    (p) =>
      (category === 'Semua' || p.kategori === category) &&
      p.nama.toLowerCase().includes(keyword),
  )

  const cartCount = getCartCount(cart)

  async function addToCart(product) {
    if (!session) {
      navigate('/login')
      return
    }
    if (!product || product.stok <= 0) return
    setAddingProductId(product.id)
    setCartActionError('')
    try {
      await addCartItem(product.id)
      setCart(await getCart())
      setCartError('')
    } catch (error) {
      setCartActionError(error.message)
    } finally {
      setAddingProductId(null)
    }
  }

   
  function interceptLogoutClick(e) {
    const btn = e.target.closest('.navbar__actions .outline-btn')
    if (!btn) return
    if (!session) return
    e.preventDefault()
    e.stopPropagation()
    setShowLogoutConfirm(true)
  }

  
  async function confirmLogout() {
    setLoggingOut(true)
    await logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen flex flex-col" onClickCapture={interceptLogoutClick}>
      <Navbar
        search={search}
        onSearchChange={setSearch}
        cartCount={cartCount}
        onLogoutClick={() => setShowLogoutConfirm(true)}
      />

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-6">
        <HeroSection />
        <CategoryTabs categories={categories} active={category} onChange={setCategory} />

        <section id="daftar-barang" className="scroll-mt-24">
          <h2 className="m-0 text-2xl sm:text-3xl font-extrabold text-ink">Daftar Barang</h2>
          <p className="mt-1 mb-5 text-sm sm:text-base text-muted">
            {category === 'Semua' ? 'Barang yang tersedia di warung' : `Kategori: ${category}`}
          </p>

          {!isOpen && <WarungClosedBanner />}

          {!isSeller && cartCount > 0 && isOpen && (
            <Link
              className="inline-block mb-4 px-4 py-2 rounded-lg bg-red text-white font-semibold text-sm hover:bg-red-dark transition-colors"
              to="/keranjang"
            >
              Lihat keranjang ({cartCount})
            </Link>
          )}
          {!isSeller && cartError && <p className="py-8 text-center text-red" role="alert">Keranjang tidak dapat dimuat: {cartError}</p>}
          {!isSeller && cartActionError && <p className="py-8 text-center text-red" role="alert">{cartActionError}</p>}

          {loading ? (
            <p className="py-10 text-center text-muted">Memuat barang dari database...</p>
          ) : visible.length === 0 ? (
            <p className="py-10 text-center text-muted">Barang tidak ditemukan</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {visible.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  isWarungClosed={!isOpen}
                  onAdd={isSeller ? null : addToCart}
                  adding={addingProductId === p.id}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />

      {!isSeller && <WhatsAppButton />}
      {showLogoutConfirm && (
        <div
          style={modalStyles.overlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-title"
          onClick={() => !loggingOut && setShowLogoutConfirm(false)}
        >
          <div style={modalStyles.box} onClick={(e) => e.stopPropagation()}>
            <h3 id="logout-title" style={modalStyles.title}>Yakin mau keluar?</h3>
            <p style={modalStyles.text}>Kamu harus login lagi untuk belanja.</p>
            <div style={modalStyles.actions}>
              <button
                type="button"
                style={modalStyles.cancel}
                onClick={() => setShowLogoutConfirm(false)}
                disabled={loggingOut}
              >
                Batal
              </button>
              <button
                type="button"
                style={modalStyles.confirm}
                onClick={confirmLogout}
                disabled={loggingOut}
              >
                {loggingOut ? 'Keluar...' : 'Ya, keluar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}