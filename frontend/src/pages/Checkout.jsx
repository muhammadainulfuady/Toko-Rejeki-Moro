import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import {
  CartIcon,
  CreditCardIcon,
  MapPinIcon,
  MessageSquareIcon,
  QrIcon,
  TruckIcon,
  UserIcon,
} from '../components/icons.jsx'
import { getSession } from '../services/auth.js'
import { clearCart, getCart, getCartCount, createOrderApi } from '../services/cart.js'
import { createMockOrderId, saveMockOrder } from '../services/mockCheckout.js'
import '../styles/layout.css'
import '../styles/checkout.css'

const SHIPPING_FEE = 5000

function formatRupiah(value) {
  return `Rp ${Number(value).toLocaleString('id-ID')}`
}

function CheckoutSection({ icon: Icon, title, description, required, className = '', children }) {
  return (
    <section className={`checkout-section ${className}`}>
      <div className="checkout-section__heading">
        <span className="checkout-section__icon"><Icon /></span>
        <div>
          <h2>{title}{required && <span className="checkout-required"> *</span>}</h2>
          {description && <p>{description}</p>}
        </div>
      </div>
      {children}
    </section>
  )
}

export default function Checkout() {
  const navigate = useNavigate()
  const session = getSession()
  const [cart, setCart] = useState({ items: [], totalSubtotal: 0 })
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [address, setAddress] = useState('')
  const [note, setNote] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  useEffect(() => {
    let active = true
    getCart()
      .then((cartData) => {
        if (active) setCart(cartData)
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

  const items = cart.items
  const itemCount = getCartCount(cart)
  const subtotal = cart.totalSubtotal
  const hasUnavailableItems = items.some((item) => !item.tersedia)
  const hasAddressError = submitted && !address.trim()
  const hasPaymentError = submitted && !paymentMethod

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
    setSubmitError('')
    if (!address.trim() || !paymentMethod || items.length === 0 || hasUnavailableItems || submitting) return
    setSubmitting(true)

    try {
      const responseData = await createOrderApi({
        alamat_pengiriman: address.trim(),
        catatan_pesanan: note.trim(),
        metode_pembayaran: paymentMethod.toUpperCase(),
      })

      // TAMBAHKAN INI: Untuk melihat apa yang dikembalikan backend
      console.log("Respon Backend:", responseData);

      // Kadang harus responseData.data tergantung setingan api.js kamu
      saveMockOrder(responseData)
      navigate('/pembayaran-berhasil')
    } catch (error) {
      // TAMBAHKAN INI: Untuk melihat error aslinya
      console.error("Gagal Pindah Halaman:", error);
      setSubmitError(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function retryLoadCart() {
    setLoading(true)
    setLoadError('')
    try {
      setCart(await getCart())
    } catch (error) {
      setLoadError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <Navbar cartCount={itemCount} />

      <main className="container checkout-page">
        <header className="checkout-heading">
          <h1>Checkout</h1>
          <p>Periksa data pemesan, barang, dan pengiriman sebelum membuat pesanan.</p>
        </header>

        {submitted && (hasAddressError || hasPaymentError || items.length === 0 || hasUnavailableItems) && (
          <p className="checkout-alert" role="alert">
            Pesanan belum bisa dibuat. Lengkapi alamat dan metode pembayaran, pastikan barang tersedia, dan keranjang berisi barang.
          </p>
        )}
        {submitError && <p className="checkout-alert" role="alert">{submitError}</p>}

        {loading ? (
          <p className="checkout-loading" role="status">Memuat keranjang dari database...</p>
        ) : loadError ? (
          <section className="checkout-empty">
            <h2>Keranjang tidak dapat dimuat</h2>
            <p>{loadError}</p>
            <button className="checkout-button" type="button" onClick={retryLoadCart}>Coba Lagi</button>
          </section>
        ) : items.length === 0 ? (
          <section className="checkout-empty">
            <h2>Keranjangmu masih kosong</h2>
            <p>Tambahkan barang sebelum melanjutkan checkout.</p>
            <Link className="checkout-button" to="/keranjang">Kembali ke Keranjang</Link>
          </section>
        ) : (
          <form className="checkout-layout" onSubmit={handleSubmit} noValidate>
            <div className="checkout-main">
              <CheckoutSection
                icon={UserIcon}
                title="Identitas Pemesan"
                description="Diambil otomatis dari akunmu. Identitas ini tidak dapat diubah."
              >
                <div className="checkout-identity">
                  <label>
                    <span>Nama Lengkap</span>
                    <input type="text" value={session?.nama ?? ''} readOnly aria-readonly="true" />
                  </label>
                  <label>
                    <span>Nomor WhatsApp</span>
                    <input type="tel" value={session?.wa ?? ''} readOnly aria-readonly="true" />
                  </label>
                </div>
              </CheckoutSection>

              <CheckoutSection
                icon={CartIcon}
                title="Barang yang Dipesan"
                description={`${itemCount} pcs dari ${items.length} jenis barang.`}
                className="checkout-order-items"
              >
                <ul>
                  {items.map((item) => (
                    <li key={item.id}>
                      <div>
                        <strong>{item.nama}</strong>
                        <span>{item.quantity} x {formatRupiah(item.harga)}</span>
                      </div>
                      <strong>{formatRupiah(item.subtotal)}</strong>
                    </li>
                  ))}
                </ul>
              </CheckoutSection>

              <CheckoutSection
                icon={MapPinIcon}
                title="Alamat Pengiriman"
                description="Wajib diisi. Tulis selengkap mungkin supaya mudah diantar."
                required
                className={hasAddressError ? 'checkout-section--invalid' : ''}
              >
                <textarea
                  maxLength={200}
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="Contoh: Jl. Merdeka No. 12, RT 02/RW 05, Kel. Sukomulyo"
                  aria-label="Alamat pengiriman"
                  aria-invalid={hasAddressError}
                />
                <div className="checkout-field-meta">
                  <span>Tulis selengkap mungkin supaya mudah diantar.</span>
                  <span>{address.length} / 200</span>
                </div>
                {hasAddressError && <p className="checkout-field-error">Alamat pengiriman wajib diisi.</p>}
              </CheckoutSection>

              <CheckoutSection icon={TruckIcon} title="Pengiriman">
                <div className="checkout-option checkout-option--selected">
                  <span className="checkout-option__radio" aria-hidden="true" />
                  <span className="checkout-option__icon"><TruckIcon /></span>
                  <span className="checkout-option__label">
                    <strong>Kurir Toko</strong>
                    <small>Diantar hari ini</small>
                  </span>
                  <strong className="checkout-option__price">{formatRupiah(SHIPPING_FEE)}</strong>
                </div>
              </CheckoutSection>

              <CheckoutSection
                icon={CreditCardIcon}
                title="Metode Pembayaran"
                description="Pilih metode pembayaran."
                required
                className={hasPaymentError ? 'checkout-section--invalid' : ''}
              >
                <div className="checkout-options">
                  <label className={`checkout-option ${paymentMethod === 'cod' ? 'checkout-option--selected' : ''}`}>
                    <input
                      type="radio"
                      name="payment"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={(event) => setPaymentMethod(event.target.value)}
                    />
                    <span className="checkout-option__icon"><CreditCardIcon /></span>
                    <span className="checkout-option__label">
                      <strong>Bayar di Tempat (COD)</strong>
                      <small>Bayar tunai ke kurir saat pesanan sampai.</small>
                    </span>
                  </label>
                  <label className={`checkout-option ${paymentMethod === 'qris' ? 'checkout-option--selected' : ''}`}>
                    <input
                      type="radio"
                      name="payment"
                      value="qris"
                      checked={paymentMethod === 'qris'}
                      onChange={(event) => setPaymentMethod(event.target.value)}
                    />
                    <span className="checkout-option__icon"><QrIcon /></span>
                    <span className="checkout-option__label">
                      <strong>QRIS</strong>
                      <small>Mode simulasi: pembayaran akan langsung berhasil.</small>
                    </span>
                  </label>
                </div>
                {hasPaymentError && <p className="checkout-field-error">Pilih salah satu metode pembayaran.</p>}
              </CheckoutSection>

              <CheckoutSection
                icon={MessageSquareIcon}
                title={<>Catatan Pesanan <span className="checkout-optional">(opsional)</span></>}
                description="Tulis permintaan khusus untuk penjual, misalnya sambal dipisah."
              >
                <textarea
                  maxLength={200}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Contoh: sambal dipisah, tanpa bawang goreng"
                  aria-label="Catatan pesanan"
                />
                <div className="checkout-field-meta">
                  <span>Boleh dikosongkan</span>
                  <span>{note.length} / 200</span>
                </div>
              </CheckoutSection>
            </div>

            <aside className="checkout-summary">
              <h2>Ringkasan Pesanan</h2>
              <div className="checkout-summary__row">
                <span>Jumlah barang</span>
                <strong>{itemCount} pcs ({items.length} jenis)</strong>
              </div>
              <div className="checkout-summary__row">
                <span>Subtotal</span>
                <strong>{formatRupiah(subtotal)}</strong>
              </div>
              <div className="checkout-summary__row">
                <span>Ongkos kirim</span>
                <strong>{formatRupiah(SHIPPING_FEE)}</strong>
              </div>
              <div className="checkout-summary__total">
                <span>Total tagihan</span>
                <strong>{formatRupiah(subtotal + SHIPPING_FEE)}</strong>
              </div>
              <button
                className="checkout-button checkout-button--block"
                type="submit"
                disabled={submitting || hasUnavailableItems}
              >
                {submitting ? 'Membuat Pesanan...' : 'Buat Pesanan'}
              </button>
              <Link className="checkout-summary__back" to="/keranjang">Kembali ke Keranjang</Link>
            </aside>
          </form>
        )}
      </main>

      <Footer />
    </div>
  )
}
