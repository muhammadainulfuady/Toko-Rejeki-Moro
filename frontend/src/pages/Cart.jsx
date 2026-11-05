import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import { CartIcon, PhotoPlaceholderIcon, TrashIcon, TruckIcon } from '../components/icons.jsx'
import { getProducts } from '../services/products.js'
import { readCart, writeCart } from '../services/cart.js'
import '../styles/layout.css'
import '../styles/cart.css'

function formatRupiah(value) {
  return `Rp ${Number(value).toLocaleString('id-ID')}`
}

export default function Cart() {
  const [cart, setCart] = useState(readCart)
  const [products, setProducts] = useState([])
  const [note, setNote] = useState('')
  const [checkoutMessage, setCheckoutMessage] = useState('')

  useEffect(() => {
    let active = true
    getProducts().then((items) => {
      if (active) setProducts(items)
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
          if (!product) return null
          return {
            ...product,
            quantity: Math.min(Number(entry.quantity) || 1, Number(product.stok) || 0),
          }
        })
        .filter((item) => item && item.quantity > 0),
    [cart, products],
  )

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce((sum, item) => sum + Number(item.harga) * item.quantity, 0)
  const cartCount = itemCount

  function updateQuantity(product, quantity) {
    setCart((current) => {
      const next = { ...current }
      if (quantity <= 0) {
        delete next[product.id]
      } else {
        next[product.id] = {
          product,
          quantity: Math.min(quantity, Number(product.stok) || 0),
        }
      }
      writeCart(next)
      return next
    })
    setCheckoutMessage('')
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

        {items.length === 0 ? (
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
                        onClick={() => updateQuantity(item, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Tambah ${item.nama}`}
                        disabled={item.quantity >= item.stok}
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
