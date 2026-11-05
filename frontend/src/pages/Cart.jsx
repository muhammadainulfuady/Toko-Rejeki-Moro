import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import { CartIcon, PhotoPlaceholderIcon, TrashIcon, TruckIcon } from '../components/icons.jsx'
import { getProducts } from '../services/products.js'
import { getCart, removeCartItem, updateCartItem } from '../services/cart.js'
import '../styles/layout.css'
import '../styles/cart.css'

function formatRupiah(value) {
  return `Rp ${Number(value).toLocaleString('id-ID')}`
}

export default function Cart() {
  const [cart, setCart] = useState({})
  const [products, setProducts] = useState([])
  const [note, setNote] = useState('')
  const [checkoutMessage, setCheckoutMessage] = useState('')
  const [cartError, setCartError] = useState('')
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    let active = true
    Promise.all([getProducts(), getCart()])
      .then(([productItems, cartItems]) => {
        if (!active) return
        setProducts(productItems)
        setCart(cartItems)
      })
      .catch((error) => {
        if (active) setCartError(error.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const items = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, entry]) => {
          const product = products.find((item) => String(item.id) === String(id)) || entry.product
          return {
            ...entry.product,
            ...product,
            harga: entry.product.harga,
            stok: entry.product.stok,
            image: product.image || entry.product.image,
            quantity: entry.quantity,
            available: entry.available,
          }
        })
        .filter((item) => item && item.quantity > 0),
    [cart, products],
  )

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce((sum, item) => sum + Number(item.harga) * item.quantity, 0)
  const cartCount = itemCount

  async function updateQuantity(product, quantity) {
    setUpdating(true)
    setCheckoutMessage('')
    setCartError('')
    try {
      if (quantity <= 0) {
        await removeCartItem(product.id)
      } else {
        await updateCartItem(product.id, quantity)
      }
      setCart(await getCart())
    } catch (error) {
      setCartError(error.message)
    } finally {
      setUpdating(false)
    }
  }

  function handleCheckout() {
    setCheckoutMessage('Fitur checkout belum tersedia. Keranjang Anda tetap tersimpan.')
  }

  return (
    <div className="page">
      <Navbar cartCount={cartCount} />

      <main className="container cart-page">
        <header className="cart-heading">
          <h1>Keranjang Belanja</h1>
          <p>Periksa barang dan jumlahnya sebelum checkout.</p>
        </header>

        {cartError && <p role="alert">{cartError}</p>}
        {loading ? (
          <p role="status">Memuat keranjang...</p>
        ) : cartError ? null : items.length === 0 ? (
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
              <section className="cart-items" aria-label="Barang di keranjang">
                {items.map((item) => (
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
                        disabled={updating || !item.available || item.quantity >= item.stok}
                        onClick={() => updateQuantity(item, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <strong className="cart-item__total">
                      {formatRupiah(Number(item.harga) * item.quantity)}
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

              <section className="cart-note">
                <div className="cart-note__heading">
                  <span aria-hidden="true">▤</span>
                  <div>
                    <h2>Catatan Pesanan <span>(opsional)</span></h2>
                    <p>Tulis permintaan khusus untuk penjual, misalnya sambal dipisah.</p>
                  </div>
                </div>
                <textarea
                  maxLength={200}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Contoh: sambal dipisah, tanpa bawang goreng"
                  aria-label="Catatan pesanan"
                />
                <div className="cart-note__meta">
                  <span>Boleh dikosongkan</span>
                  <span>{note.length} / 200</span>
                </div>
              </section>
            </div>

            <aside className="cart-summary">
              <h2>Ringkasan Belanja</h2>
              <div className="cart-summary__row">
                <span>Jumlah barang</span>
                <strong>{itemCount} pcs ({items.length} jenis)</strong>
              </div>
              <div className="cart-summary__shipping">
                <TruckIcon />
                <span>Ongkos kirim dihitung saat checkout.</span>
              </div>
              <div className="cart-summary__subtotal">
                <span>Subtotal</span>
                <strong>{formatRupiah(subtotal)}</strong>
              </div>
              <button className="cart-button cart-button--block" type="button" onClick={handleCheckout}>
                Lanjut ke Checkout
              </button>
              {checkoutMessage && (
                <p className="cart-summary__message" role="status">{checkoutMessage}</p>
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
