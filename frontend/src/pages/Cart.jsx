import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import WarungClosedBanner from '../components/WarungClosedBanner.jsx'
import { CartIcon, PhotoPlaceholderIcon, TrashIcon, TruckIcon } from '../components/icons.jsx'
import { getCart, getCartCount, removeCartItem, updateCartItem } from '../services/cart.js'
import { getProducts } from '../services/products.js'
import { useWarungStatus } from '../services/warung.js'
import '../styles/layout.css'
import '../styles/cart.css'

function formatRupiah(value) {
  return `Rp ${Number(value).toLocaleString('id-ID')}`
}

function addProductDetails(cart, products) {
  return {
    ...cart,
    items: cart.items.map((item) => {
      const product = products.find((entry) => String(entry.id) === String(item.id))
      return {
        ...item,
        kategori: product?.kategori ?? 'Barang',
        image: item.image ?? product?.image ?? null,
        beratGram: Number(product?.berat_gram) || item.beratGram || 100,
      }
    }),
  }
}

export default function Cart() {
  const navigate = useNavigate()
  const [isOpen] = useWarungStatus()
  const [cart, setCart] = useState({ items: [], totalSubtotal: 0 })
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    let active = true
    Promise.all([getCart(), getProducts()])
      .then(([cartData, productData]) => {
        if (!active) return
        setProducts(productData)
        setCart(addProductDetails(cartData, productData))
      })
      .catch((error) => {
        if (active) setLoadError(error.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const itemCount = getCartCount(cart)
  const hasUnavailableItems = cart.items.some((item) => !item.tersedia)

  async function refreshCart() {
    const updatedCart = await getCart()
    setCart(addProductDetails(updatedCart, products))
  }

  async function updateQuantity(item, quantity) {
    setUpdating(true)
    setActionError('')
    try {
      if (quantity <= 0) {
        await removeCartItem(item.id)
      } else {
        await updateCartItem(item.id, quantity)
      }
      await refreshCart()
    } catch (error) {
      setActionError(error.message)
    } finally {
      setUpdating(false)
    }
  }

  async function retryLoadCart() {
    setLoading(true)
    setLoadError('')
    try {
      const [cartData, productData] = await Promise.all([getCart(), getProducts()])
      setProducts(productData)
      setCart(addProductDetails(cartData, productData))
    } catch (error) {
      setLoadError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <Navbar cartCount={itemCount} />

      <main className="container cart-page">
        <header className="cart-heading">
          <h1>Keranjang Belanja</h1>
          <p>Periksa barang dan jumlahnya sebelum checkout.</p>
        </header>

        {!isOpen && <WarungClosedBanner />}

        {loading ? (
          <p className="cart-error" role="status">Memuat keranjang dari database...</p>
        ) : loadError ? (
          <section className="cart-empty" role="alert">
            <h2>Keranjang tidak dapat dimuat</h2>
            <p>{loadError}</p>
            <button className="cart-button" type="button" onClick={retryLoadCart}>Coba Lagi</button>
          </section>
        ) : cart.items.length === 0 ? (
          <section className="cart-empty">
            <div className="cart-empty__icon">
              <CartIcon />
            </div>
            <h2>Keranjangmu masih kosong</h2>
            <p>Pilih barang dari katalog, lalu masukkan ke keranjang.</p>
            <Link className="cart-button" to="/#daftar-barang">
              Lihat Daftar Barang
            </Link>
          </section>
        ) : (
          <div className="cart-layout">
            <div className="cart-main">
              {actionError && <p className="cart-error" role="alert">{actionError}</p>}
              <section className="cart-items" aria-label="Barang di keranjang">
                {cart.items.map((item) => (
                  <article className="cart-item" key={item.id}>
                    <div className="cart-item__image">
                      {item.image ? (
                        <img src={item.image} alt="" />
                      ) : (
                        <PhotoPlaceholderIcon />
                      )}
                    </div>
                    <div className="cart-item__details">
                      <span className="cart-item__category">{item.kategori}</span>
                      <h2>{item.nama}</h2>
                      <p>{formatRupiah(item.harga)} / pcs</p>
                      <p>Stok: {item.stok}</p>
                      {!item.tersedia && <p className="cart-error">Jumlah melebihi stok tersedia.</p>}
                    </div>
                    <div className="cart-item__quantity" aria-label={`Jumlah ${item.nama}`}>
                      <button
                        type="button"
                        aria-label={`Kurangi ${item.nama}`}
                        disabled={updating}
                        onClick={() => updateQuantity(item, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Tambah ${item.nama}`}
                        disabled={updating || item.quantity >= item.stok || !item.tersedia}
                        onClick={() => updateQuantity(item, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <strong className="cart-item__total">
                      {formatRupiah(item.subtotal)}
                    </strong>
                    <button
                      className="cart-item__remove"
                      type="button"
                      aria-label={`Hapus ${item.nama} dari keranjang`}
                      disabled={updating}
                      onClick={() => updateQuantity(item, 0)}
                    >
                      <TrashIcon />
                    </button>
                  </article>
                ))}
              </section>
            </div>

            <aside className="cart-summary">
              <h2>Ringkasan Belanja</h2>
              <div className="cart-summary__row">
                <span>Jumlah barang</span>
                <strong>{itemCount} pcs ({cart.items.length} jenis)</strong>
              </div>
              <div className="cart-summary__shipping">
                <TruckIcon />
                <span>Ongkos kirim dihitung saat checkout.</span>
              </div>
              <div className="cart-summary__subtotal">
                <span>Subtotal</span>
                <strong>{formatRupiah(cart.totalSubtotal)}</strong>
              </div>
              {!isOpen ? (
                <button
                  className="cart-button cart-button--block cart-button--closed"
                  type="button"
                  disabled
                >
                  Warung Sedang Tutup
                </button>
              ) : hasUnavailableItems ? (
                <p className="cart-error" role="alert">
                  Perbarui jumlah atau hapus barang yang stoknya tidak mencukupi sebelum checkout.
                </p>
              ) : (
                <button
                  className="cart-button cart-button--block"
                  type="button"
                  onClick={() => navigate('/checkout')}
                >
                  Lanjut ke Checkout
                </button>
              )}
              <Link className="cart-summary__continue" to="/#daftar-barang">
                Lanjut Belanja
              </Link>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
