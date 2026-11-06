import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import HeroSection from '../components/HeroSection.jsx'
import CategoryTabs from '../components/CategoryTabs.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { CATEGORIES, getCategories, getProducts } from '../services/products.js'
import { getCartCount, readCart, writeCart } from '../services/cart.js'
import { Link } from 'react-router-dom'
import '../styles/layout.css'
import '../styles/beranda.css'

export default function Beranda() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState(CATEGORIES)
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('Semua')
  const [search, setSearch] = useState('')
  // Keranjang disimpan di browser agar tetap tersedia saat membuka halaman keranjang.
  const [cart, setCart] = useState(readCart)

  useEffect(() => {
    let active = true

    Promise.all([getProducts(), getCategories()]).then(([prodData, katData]) => {
      if (!active) return
      setProducts(prodData)
      setCategories(katData)
      setLoading(false)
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

  function addToCart(product) {
    if (!product || product.stok <= 0) return
    setCart((current) => {
      const next = {
        ...current,
        [product.id]: {
          product,
          quantity: Math.min((current[product.id]?.quantity ?? 0) + 1, product.stok),
        },
      }
      writeCart(next)
      return next
    })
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

          {loading ? (
            <p className="catalog__empty">Memuat barang dari database...</p>
          ) : visible.length === 0 ? (
            <p className="catalog__empty">Barang tidak ditemukan</p>
          ) : (
            <div className="grid">
              {visible.map((p) => (
                <ProductCard key={p.id} product={p} onAdd={addToCart} />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  )
}
