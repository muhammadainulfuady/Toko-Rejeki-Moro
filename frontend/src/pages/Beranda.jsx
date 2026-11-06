import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import HeroSection from '../components/HeroSection.jsx'
import CategoryTabs from '../components/CategoryTabs.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { CATEGORIES, getCategories, getProducts } from '../services/products.js'
import { addCartItem, getCart, getCartCount } from '../services/cart.js'
import { Link } from 'react-router-dom'
import '../styles/layout.css'
import '../styles/beranda.css'

export default function Beranda() {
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

    getCart()
      .then((cartData) => {
        if (active) setCart(cartData)
      })
      .catch((error) => {
        if (active) setCartError(error.message)
      })

    return () => {
      active = false
    }
  }, [])

  const keyword = search.trim().toLowerCase()
  const visible = products.filter(
    (p) =>
      (category === 'Semua' || p.kategori === category) &&
      p.nama.toLowerCase().includes(keyword),
  )

  const cartCount = getCartCount(cart)

  async function addToCart(product) {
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

  return (
    <div className="page">
      <Navbar search={search} onSearchChange={setSearch} cartCount={cartCount} />

      <main className="container">
        <HeroSection />
        <CategoryTabs categories={categories} active={category} onChange={setCategory} />

        <section id="daftar-barang" className="catalog">
          <h2 className="catalog__title">Daftar Barang</h2>
          <p className="catalog__sub">
            {category === 'Semua' ? 'Barang yang tersedia di warung' : `Kategori: ${category}`}
          </p>
          {cartCount > 0 && (
            <Link className="catalog__cart-link" to="/keranjang">
              Lihat keranjang ({cartCount})
            </Link>
          )}
          {cartError && <p className="catalog__empty" role="alert">Keranjang tidak dapat dimuat: {cartError}</p>}
          {cartActionError && <p className="catalog__empty" role="alert">{cartActionError}</p>}

          {loading ? (
            <p className="catalog__empty">Memuat barang dari database...</p>
          ) : visible.length === 0 ? (
            <p className="catalog__empty">Barang tidak ditemukan</p>
          ) : (
            <div className="grid">
              {visible.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onAdd={addToCart}
                  adding={addingProductId === p.id}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  )
}
