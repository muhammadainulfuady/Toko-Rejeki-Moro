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
import WarungClosedBanner from '../components/WarungClosedBanner.jsx'
import { getSession } from '../services/auth.js'
import { clearCart, getCart, getCartCount, searchDestinationApi,
  calculateShippingApi, createOrderApi, checkoutPaymentApi } from '../services/cart.js'
import { createMockOrderId, saveMockOrder } from '../services/mockCheckout.js'
import { useWarungStatus } from '../services/warung.js'
import '../styles/layout.css'
import '../styles/checkout.css'

// const SHIPPING_FEE = 5000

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

function loadMidtransSnap(clientKey) {
  return new Promise((resolve) => {
    if (window.snap) {
      resolve(true)
      return
    }
    const scriptId = 'midtrans-snap-script'
    const existingScript = document.getElementById(scriptId)
    if (existingScript) {
      existingScript.onload = () => resolve(true)
      existingScript.onerror = () => resolve(false)
      if (window.snap) resolve(true)
      return
    }
    const script = document.createElement('script')
    script.id = scriptId
    script.src = 'https://app.sandbox.midtrans.com/snap/snap.js'
    if (clientKey) {
      script.setAttribute('data-client-key', clientKey)
    }
    script.async = true
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export default function Checkout() {
  const navigate = useNavigate()
  const session = getSession()
  const [isOpen] = useWarungStatus()
  const [cart, setCart] = useState({ items: [], totalSubtotal: 0 })
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [address, setAddress] = useState('')
  const [note, setNote] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  // state untuk pencarian kecamatan, eksepdisi
  const [searchKeyword, setSearchKeyword] = useState('')
  const [destinations, setDestinations] = useState([])
  const [searchingDest, setSearchingDest] = useState(false)
  const [destError, setDestError] = useState('')
  const [selectedDestination, setSelectedDestination] = useState(null)

  const [shippingOptions, setShippingOptions] = useState([])
  const [selectedCourier, setSelectedCourier] = useState(null)
  const [loadingCost, setLoadingCost] = useState(false)
  const [costError, setCostError] = useState('')

  const [createdOrder, setCreatedOrder] = useState(null)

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

  const hasDestinationError = submitted && !selectedDestination
  const hasCourierError = submitted && !selectedCourier

  // Menghitung total berat seluruh barang di keranjang (gram)
  const totalWeightGram =
    cart.totalBeratGram > 0
      ? cart.totalBeratGram
      : items.reduce((sum, item) => sum + (item.beratGram || 100) * item.quantity, 0)

  // Harga ongkir otomatis mengikuti kurir yang sedang dipilih
  const shippingFee = selectedCourier ? Number(selectedCourier.cost) : 0

  useEffect(() => {
    const keyword = searchKeyword.trim()
    if (selectedDestination && keyword === selectedDestination.label) return

    if (keyword.length < 3) {
      setDestinations([])
      setDestError('')
      return
    }

    let active = true
    const timer = setTimeout(() => {
      setSearchingDest(true)
      setDestError('')
      searchDestinationApi(keyword)
        .then((list) => {
          if (!active) return
          const results = Array.isArray(list) ? list : []
          setDestinations(results)
          if (results.length === 0) {
            setDestError('Lokasi tidak ditemukan. Coba kata kunci kecamatan/kota lain.')
          }
        })
        .catch((err) => {
          if (active) {
            setDestinations([])
            setDestError(err.message)
          }
        })
        .finally(() => {
          if (active) setSearchingDest(false)
        })
    }, 400)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [searchKeyword, selectedDestination])

  // [TAMBAHKAN FUNGSI INI UNTUK MENGHITUNG ONGKIR SAAT KECAMATAN DIKLIK]
  async function handleSelectDestination(dest) {
    setSelectedDestination(dest)
    setSearchKeyword(dest.label)
    setDestinations([])
    setDestError('')

    setLoadingCost(true)
    setCostError('')
    setShippingOptions([])
    setSelectedCourier(null)

    try {
      const options = await calculateShippingApi({
        id_tujuan: dest.id,
        berat_gram: Math.max(totalWeightGram, 100),
      })
      const list = Array.isArray(options) ? options : []
      setShippingOptions(list)
      if (list.length > 0) {
        setSelectedCourier(list[0]) // Otomatis pilih kurir pertama agar harga langsung muncul
      } else {
        setCostError('Tidak ada layanan pengiriman yang tersedia untuk lokasi ini.')
      }
    } catch (err) {
      setCostError(err.message)
    } finally {
      setLoadingCost(false)
    }
  }


async function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
    setSubmitError('')

    if (!isOpen) {
      setSubmitError('Warung sedang tutup. Silakan memesan kembali saat warung buka.')
      return
    }

    if (
      !address.trim() ||
      !selectedDestination ||
      !selectedCourier ||
      !paymentMethod ||
      items.length === 0 ||
      hasUnavailableItems ||
      submitting
    ) {
      return
    }

    setSubmitting(true)
    const selectedMethod = paymentMethod.toUpperCase() // 'COD' atau 'QRIS'

    try {
      // 1. Buat pesanan di database MySQL (/pesanan/create)
   const orderData =
     createdOrder ??
     (await createOrderApi({
       alamat_pengiriman: address.trim(),
       lokasi_tujuan_id: selectedDestination.id,
       lokasi_tujuan_nama: selectedDestination.label,
       kurir: `${selectedCourier.code.toUpperCase()} - ${selectedCourier.service}`,
       ongkos_kirim: shippingFee,
       metode_pembayaran: selectedMethod,
       catatan_pesanan: note.trim(),
     }))

   // Simpan di state agar jika langkah ke-2 (Midtrans) gagal dan user klik lagi, 
   // tidak membuat pesanan baru tapi langsung lanjut mencoba bayar orderData yang sama
    setCreatedOrder(orderData)
      // 2. Proses pembayaran ke endpoint PPL-13 (/pembayaran/checkout)
      const paymentData = await checkoutPaymentApi({
        id_pesanan: orderData.id,
        total_tagihan: orderData.total ?? (subtotal + shippingFee),
        metode_pembayaran: selectedMethod,
      })

      // Simpan data pesanan untuk ditampilkan di halaman Pembayaran Berhasil
      saveMockOrder({
        ...orderData,
        midtransOrderId: paymentData?.order_id,
      })

      // 3. Jika pilih QRIS, arahkan ke Midtrans Sandbox
      if (selectedMethod === 'QRIS') {
        // Simpan data order awal dengan status Belum dibayar
        saveMockOrder({
          ...orderData,
          statusPayment: 'Belum dibayar',
          statusOrder: 'Masuk Antrean',
          midtransOrderId: paymentData?.order_id,
          redirectUrl: paymentData?.redirect_url,
          snapToken: paymentData?.snap_token,
        })

        // Muat script Snap Midtrans secara dinamis jika ada client_key
        if (paymentData?.client_key) {
          await loadMidtransSnap(paymentData.client_key)
        }

        // Jika snap.js berhasil dimuat, buka pop-up Snap langsung di layar:
        if (window.snap && paymentData?.snap_token) {
          window.snap.pay(paymentData.snap_token, {
            onSuccess: async (result) => {
              saveMockOrder({
                ...orderData,
                statusPayment: 'Dibayar',
                statusOrder: 'Sedang Diproses',
                midtransOrderId: paymentData?.order_id,
              })
              try {
                await getPaymentStatusApi(orderData.id, paymentData?.order_id)
              } catch (_) {}
              navigate('/pembayaran-berhasil')
            },
            onPending: (result) => {
              saveMockOrder({
                ...orderData,
                statusPayment: 'Belum dibayar',
                statusOrder: 'Masuk Antrean',
                midtransOrderId: paymentData?.order_id,
                redirectUrl: paymentData?.redirect_url,
                snapToken: paymentData?.snap_token,
              })
              navigate('/pembayaran-berhasil')
            },
            onError: () => setSubmitError('Pembayaran QRIS gagal diproses.'),
            onClose: () => {
              setSubmitting(false)
              setSubmitError('Pembayaran QRIS belum diselesaikan. Silakan klik buat pesanan kembali untuk melanjutkan.')
            },
          })
          return
        }

        // Jika lewat redirect_url:
        if (paymentData?.redirect_url) {
          window.open(paymentData.redirect_url, '_blank', 'noopener,noreferrer')
          navigate('/pembayaran-berhasil')
          return
        }
      }

      // 4. Jika pilih COD, simpan dan langsung ke halaman pesanan
      saveMockOrder({
        ...orderData,
        statusPayment: 'Belum dibayar',
        statusOrder: 'Masuk Antrean',
      })
      navigate('/pembayaran-berhasil')
    } catch (error) {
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

        {!isOpen && <WarungClosedBanner />}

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
                  <div className="checkout-destination">
                  <input
                    type="text"
                    className="checkout-destination__input"
                    value={searchKeyword}
                    onChange={(e) => {
                      setSearchKeyword(e.target.value)
                      if (selectedDestination) {
                        setSelectedDestination(null)
                        setShippingOptions([])
                        setSelectedCourier(null)
                      }
                    }}
                    placeholder="Ketik kecamatan / kota tujuan (min. 3 huruf, misal: Manyar, Sleman)..."
                    aria-label="Kecamatan atau kota tujuan"
                  />

                  {searchingDest && (
                    <small className="checkout-destination__hint">Mencari kecamatan/kota...</small>
                  )}
                  {destError && <p className="checkout-field-error">{destError}</p>}

                  {destinations.length > 0 && (
                    <ul className="checkout-destination__list">
                      {destinations.map((dest) => (
                        <li key={dest.id} className="checkout-destination__item">
                          <button
                            type="button"
                            className="checkout-destination__button"
                            onClick={() => handleSelectDestination(dest)}
                          >
                            {dest.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  {selectedDestination && (
                    <small className="checkout-destination__selected">
                      ✓ Tujuan dipilih: {selectedDestination.label}
                    </small>
                  )}
                  {hasDestinationError && (
                    <p className="checkout-field-error">Pilih kecamatan/kota tujuan dari daftar pencarian.</p>
                  )}
                </div>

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

              <CheckoutSection
                icon={TruckIcon}
                title="Pengiriman"
                description="Pilih layanan ekspedisi pengiriman."
                required
                className={hasCourierError ? 'checkout-section--invalid' : ''}
              >
                {/* [GANTI ISI SECTION PENGIRIMAN DENGAN INI] */}
                {!selectedDestination ? (
                  <p className="checkout-shipping-info">
                    Pilih kecamatan/kota tujuan di atas terlebih dahulu untuk menampilkan pilihan kurir dan ongkir.
                  </p>
                ) : loadingCost ? (
                  <p className="checkout-shipping-info">Menghitung tarif ongkos kirim...</p>
                ) : costError ? (
                  <p className="checkout-field-error">{costError}</p>
                ) : (
                  <div className="checkout-options">
                    {shippingOptions.map((option, idx) => {
                      const isSelected =
                        selectedCourier?.code === option.code &&
                        selectedCourier?.service === option.service
                      return (
                        <label
                          key={`${option.code}-${option.service}-${idx}`}
                          className={`checkout-option ${isSelected ? 'checkout-option--selected' : ''}`}
                        >
                          <input
                            type="radio"
                            name="courier"
                            checked={Boolean(isSelected)}
                            onChange={() => setSelectedCourier(option)}
                          />
                          <span className="checkout-option__icon"><TruckIcon /></span>
                          <span className="checkout-option__label">
                            <strong>{option.code.toUpperCase()} - {option.service}</strong>
                            <small>
                              {option.description || option.name} • Estimasi {option.etd || '-'}
                            </small>
                          </span>
                          <strong className="checkout-option__price">{formatRupiah(option.cost)}</strong>
                        </label>
                      )
                    })}
                  </div>
                )}
                {hasCourierError && <p className="checkout-field-error">Pilih salah satu layanan pengiriman.</p>}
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
                      <small>Bayar instan menggunakan QRIS via Midtrans Sandbox.</small>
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
                {/* [EDIT BARIS INI] */}
                <strong>{selectedCourier ? formatRupiah(shippingFee) : 'Pilih tujuan'}</strong>
              </div>
              <div className="checkout-summary__total">
                <span>Total tagihan</span>
                {/* [EDIT BARIS INI] */}
                <strong>{formatRupiah(subtotal + shippingFee)}</strong>
              </div>
              {!isOpen ? (
                <button
                  className="checkout-button checkout-button--block checkout-button--closed"
                  type="button"
                  disabled
                >
                  Warung Sedang Tutup
                </button>
              ) : (
                <button
                  className="checkout-button checkout-button--block"
                  type="submit"
                  disabled={submitting || hasUnavailableItems}
                >
                  {submitting ? 'Membuat Pesanan...' : 'Buat Pesanan'}
                </button>
              )}
              <Link className="checkout-summary__back" to="/keranjang">Kembali ke Keranjang</Link>
            </aside>
          </form>
        )}
      </main>

      <Footer />
    </div>
  )
}
