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
  calculateShippingApi, createOrderApi, checkoutPaymentApi, getPaymentStatusApi } from '../services/cart.js'
import { createMockOrderId, saveMockOrder } from '../services/mockCheckout.js'
import { useWarungStatus } from '../services/warung.js'

// const SHIPPING_FEE = 5000

function formatRupiah(value) {
  return `Rp ${Number(value).toLocaleString('id-ID')}`
}

function CheckoutSection({ icon: Icon, title, description, required, className = '', children }) {
  return (
    <section className={`p-4 sm:p-5 border border-line rounded-2xl bg-white shadow-sm ${className}`}>
      <div className="flex items-start gap-3 mb-3">
        <span className="w-8 h-8 rounded-lg bg-[#fbefe8] text-red grid place-items-center shrink-0">
          <Icon />
        </span>
        <div>
          <h2 className="m-0 text-sm sm:text-base font-bold text-ink">
            {title}{required && <span className="text-red font-bold"> *</span>}
          </h2>
          {description && <p className="m-0 mt-0.5 text-xs text-muted">{description}</p>}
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
    <div className="min-h-screen flex flex-col bg-[#f9f9f9]">
      <Navbar cartCount={itemCount} />

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-6 pt-6 pb-8">
        <header className="mb-5">
          <h1 className="m-0 text-ink text-2xl sm:text-3xl font-extrabold">Checkout</h1>
          <p className="mt-1 text-sm sm:text-base text-muted">Periksa data pemesan, barang, dan pengiriman sebelum membuat pesanan.</p>
        </header>

        {!isOpen && <WarungClosedBanner />}

        {submitted && (hasAddressError || hasPaymentError || items.length === 0 || hasUnavailableItems) && (
          <p className="p-3 mb-4 border border-[#ffd1d1] rounded-xl bg-[#fff5f5] text-red text-xs sm:text-sm font-medium" role="alert">
            Pesanan belum bisa dibuat. Lengkapi alamat dan metode pembayaran, pastikan barang tersedia, dan keranjang berisi barang.
          </p>
        )}
        {submitError && <p className="p-3 mb-4 border border-[#ffd1d1] rounded-xl bg-[#fff5f5] text-red text-xs sm:text-sm font-medium" role="alert">{submitError}</p>}

        {loading ? (
          <p className="p-3 mb-3 border border-[#ffd1d1] rounded-lg bg-[#fff5f5] text-red text-sm" role="status">
            Memuat keranjang dari database...
          </p>
        ) : loadError ? (
          <section className="min-h-[300px] flex flex-col items-center justify-center p-8 text-center bg-white border border-line rounded-2xl" role="alert">
            <h2 className="m-0 text-ink text-xl font-bold">Keranjang tidak dapat dimuat</h2>
            <p className="mt-1.5 mb-4 text-sm text-muted">{loadError}</p>
            <button
              className="inline-flex items-center justify-center min-h-[42px] px-5 rounded-lg bg-red text-white text-sm font-bold hover:bg-red-dark transition-colors cursor-pointer"
              type="button"
              onClick={retryLoadCart}
            >
              Coba Lagi
            </button>
          </section>
        ) : items.length === 0 ? (
          <section className="min-h-[300px] flex flex-col items-center justify-center p-8 text-center bg-white border border-line rounded-2xl">
            <h2 className="m-0 text-ink text-xl font-bold">Keranjangmu masih kosong</h2>
            <p className="mt-1.5 mb-4 text-sm text-muted">Tambahkan barang sebelum melanjutkan checkout.</p>
            <Link
              className="inline-flex items-center justify-center min-h-[42px] px-5 rounded-lg bg-red text-white text-sm font-bold hover:bg-red-dark transition-colors"
              to="/keranjang"
            >
              Kembali ke Keranjang
            </Link>
          </section>
        ) : (
          <form className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(280px,0.95fr)] items-start gap-6" onSubmit={handleSubmit} noValidate>
            <div className="flex flex-col gap-4 min-w-0">
              <CheckoutSection
                icon={UserIcon}
                title="Identitas Pemesan"
                description="Diambil otomatis dari akunmu. Identitas ini tidak dapat diubah."
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                  <label className="flex flex-col gap-1 text-xs font-semibold text-ink">
                    <span>Nama Lengkap</span>
                    <input
                      type="text"
                      value={session?.nama ?? ''}
                      readOnly
                      aria-readonly="true"
                      className="w-full h-11 px-3.5 border border-[#e5dcd6] rounded-lg bg-[#f8f6f5] text-ink font-medium text-sm cursor-not-allowed"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-semibold text-ink">
                    <span>Nomor WhatsApp</span>
                    <input
                      type="tel"
                      value={session?.wa ?? ''}
                      readOnly
                      aria-readonly="true"
                      className="w-full h-11 px-3.5 border border-[#e5dcd6] rounded-lg bg-[#f8f6f5] text-ink font-medium text-sm cursor-not-allowed"
                    />
                  </label>
                </div>
              </CheckoutSection>

              <CheckoutSection
                icon={CartIcon}
                title="Barang yang Dipesan"
                description={`${itemCount} pcs dari ${items.length} jenis barang.`}
              >
                <ul className="divide-y divide-[#f4e8e1] list-none p-0 m-0 mt-2">
                  {items.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-4 py-2 text-sm">
                      <div className="flex-1 min-w-0">
                        <strong className="block text-ink text-sm truncate">{item.nama}</strong>
                        <span className="text-muted text-xs">{item.quantity} x {formatRupiah(item.harga)}</span>
                      </div>
                      <strong className="text-ink font-bold text-sm whitespace-nowrap">{formatRupiah(item.subtotal)}</strong>
                    </li>
                  ))}
                </ul>
              </CheckoutSection>

              <CheckoutSection
                icon={MapPinIcon}
                title="Alamat Pengiriman"
                description="Wajib diisi. Tulis selengkap mungkin supaya mudah diantar."
                required
                className={hasAddressError ? 'border-red-500' : ''}
              >
                <div className="mt-2 mb-3">
                  <input
                    type="text"
                    className="w-full h-11 px-4 border border-[#e5dcd6] rounded-lg text-sm text-ink bg-white focus:outline-red"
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
                    <small className="block mt-1 text-xs text-muted">Mencari kecamatan/kota...</small>
                  )}
                  {destError && <p className="m-0 mt-1 text-xs text-red font-medium">{destError}</p>}

                  {destinations.length > 0 && (
                    <ul className="mt-2 max-h-48 overflow-y-auto border border-line rounded-xl bg-white shadow-lg divide-y divide-gray-100 list-none p-0">
                      {destinations.map((dest) => (
                        <li key={dest.id}>
                          <button
                            type="button"
                            className="w-full text-left p-3 text-xs sm:text-sm text-ink hover:bg-[#faf1ec] cursor-pointer"
                            onClick={() => handleSelectDestination(dest)}
                          >
                            {dest.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  {selectedDestination && (
                    <small className="block mt-1.5 text-xs text-green-700 font-semibold">
                      ✓ Tujuan dipilih: {selectedDestination.label}
                    </small>
                  )}
                  {hasDestinationError && (
                    <p className="m-0 mt-1 text-xs text-red font-medium">Pilih kecamatan/kota tujuan dari daftar pencarian.</p>
                  )}
                </div>

                <textarea
                  maxLength={200}
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="Contoh: Jl. Merdeka No. 12, RT 02/RW 05, Kel. Sukomulyo"
                  aria-label="Alamat pengiriman"
                  aria-invalid={hasAddressError}
                  className="w-full min-h-[90px] p-3 border border-[#e5dcd6] rounded-lg text-sm text-ink bg-white focus:outline-red resize-y"
                />
                <div className="flex justify-between text-[0.7rem] sm:text-xs text-muted mt-1">
                  <span>Tulis selengkap mungkin supaya mudah diantar.</span>
                  <span>{address.length} / 200</span>
                </div>
                {hasAddressError && <p className="m-0 mt-1 text-xs text-red font-medium">Alamat pengiriman wajib diisi.</p>}
              </CheckoutSection>

              <CheckoutSection
                icon={TruckIcon}
                title="Pengiriman"
                description="Pilih layanan ekspedisi pengiriman."
                required
                className={hasCourierError ? 'border-red-500' : ''}
              >
                {!selectedDestination ? (
                  <p className="p-3 rounded-lg bg-amber-50 text-amber-800 text-xs sm:text-sm mt-2 border border-amber-200">
                    Pilih kecamatan/kota tujuan di atas terlebih dahulu untuk menampilkan pilihan kurir dan ongkir.
                  </p>
                ) : loadingCost ? (
                  <p className="p-3 text-xs sm:text-sm text-muted mt-2">Menghitung tarif ongkos kirim...</p>
                ) : costError ? (
                  <p className="m-0 mt-1 text-xs text-red font-medium">{costError}</p>
                ) : (
                  <div className="flex flex-col gap-2.5 mt-2">
                    {shippingOptions.map((option, idx) => {
                      const isSelected =
                        selectedCourier?.code === option.code &&
                        selectedCourier?.service === option.service
                      return (
                        <label
                          key={`${option.code}-${option.service}-${idx}`}
                          className={`flex items-center gap-3 p-3.5 border rounded-xl cursor-pointer transition-colors ${
                            isSelected ? 'border-red bg-[#fdf5f0]' : 'border-[#e5dcd6] bg-white hover:bg-[#faf1ec]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="courier"
                            checked={Boolean(isSelected)}
                            onChange={() => setSelectedCourier(option)}
                            className="accent-red w-4 h-4"
                          />
                          <span className="w-8 h-8 rounded-lg bg-[#fbefe8] text-red grid place-items-center shrink-0">
                            <TruckIcon />
                          </span>
                          <span className="flex-1 min-w-0">
                            <strong className="block text-ink text-sm">{option.code.toUpperCase()} - {option.service}</strong>
                            <small className="text-muted text-xs">
                              {option.description || option.name} • Estimasi {option.etd || '-'}
                            </small>
                          </span>
                          <strong className="text-red font-bold text-sm sm:text-base whitespace-nowrap">
                            {formatRupiah(option.cost)}
                          </strong>
                        </label>
                      )
                    })}
                  </div>
                )}
                {hasCourierError && <p className="m-0 mt-2 text-xs text-red font-medium">Pilih salah satu layanan pengiriman.</p>}
              </CheckoutSection>    

              <CheckoutSection
                icon={CreditCardIcon}
                title="Metode Pembayaran"
                description="Pilih metode pembayaran."
                required
                className={hasPaymentError ? 'border-red-500' : ''}
              >
                <div className="flex flex-col sm:flex-row gap-3 mt-2">
                  <label className={`flex-1 flex items-center gap-3 p-3.5 border rounded-xl cursor-pointer transition-colors ${
                    paymentMethod === 'cod' ? 'border-red bg-[#fdf5f0]' : 'border-[#e5dcd6] bg-white hover:bg-[#faf1ec]'
                  }`}>
                    <input
                      type="radio"
                      name="payment"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={(event) => setPaymentMethod(event.target.value)}
                      className="accent-red w-4 h-4"
                    />
                    <span className="w-8 h-8 rounded-lg bg-[#fbefe8] text-red grid place-items-center shrink-0">
                      <CreditCardIcon />
                    </span>
                    <span className="flex-1 min-w-0">
                      <strong className="block text-ink text-sm">Bayar di Tempat (COD)</strong>
                      <small className="text-muted text-xs">Bayar tunai ke kurir saat pesanan sampai.</small>
                    </span>
                  </label>
                  <label className={`flex-1 flex items-center gap-3 p-3.5 border rounded-xl cursor-pointer transition-colors ${
                    paymentMethod === 'qris' ? 'border-red bg-[#fdf5f0]' : 'border-[#e5dcd6] bg-white hover:bg-[#faf1ec]'
                  }`}>
                    <input
                      type="radio"
                      name="payment"
                      value="qris"
                      checked={paymentMethod === 'qris'}
                      onChange={(event) => setPaymentMethod(event.target.value)}
                      className="accent-red w-4 h-4"
                    />
                    <span className="w-8 h-8 rounded-lg bg-[#fbefe8] text-red grid place-items-center shrink-0">
                      <QrIcon />
                    </span>
                    <span className="flex-1 min-w-0">
                      <strong className="block text-ink text-sm">QRIS</strong>
                      <small className="text-muted text-xs">Bayar instan via Midtrans Sandbox.</small>
                    </span>
                  </label>
                </div>
                {hasPaymentError && <p className="m-0 mt-2 text-xs text-red font-medium">Pilih salah satu metode pembayaran.</p>}
              </CheckoutSection>

              <CheckoutSection
                icon={MessageSquareIcon}
                title={<>Catatan Pesanan <span className="text-muted font-normal text-xs">(opsional)</span></>}
                description="Tulis permintaan khusus untuk penjual, misalnya sambal dipisah."
              >
                <textarea
                  maxLength={200}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Contoh: sambal dipisah, tanpa bawang goreng"
                  aria-label="Catatan pesanan"
                  className="w-full min-h-[80px] p-3 border border-[#e5dcd6] rounded-lg text-sm text-ink bg-white focus:outline-red resize-y mt-2"
                />
                <div className="flex justify-between text-[0.7rem] sm:text-xs text-muted mt-1">
                  <span>Boleh dikosongkan</span>
                  <span>{note.length} / 200</span>
                </div>
              </CheckoutSection>
            </div>

            <aside className="p-5 sm:p-6 rounded-2xl bg-peach text-ink order-first lg:order-last shadow-sm">
              <h2 className="m-0 mb-3.5 text-lg font-bold">Ringkasan Pesanan</h2>
              <div className="flex items-center justify-between text-xs sm:text-sm mb-2.5">
                <span>Jumlah barang</span>
                <strong className="text-right">{itemCount} pcs ({items.length} jenis)</strong>
              </div>
              <div className="flex items-center justify-between text-xs sm:text-sm mb-2.5">
                <span>Subtotal</span>
                <strong>{formatRupiah(subtotal)}</strong>
              </div>
              <div className="flex items-center justify-between text-xs sm:text-sm mb-2.5">
                <span>Ongkos kirim</span>
                <strong>{selectedCourier ? formatRupiah(shippingFee) : 'Pilih tujuan'}</strong>
              </div>
              <div className="flex items-center justify-between text-sm sm:text-base my-3.5 pt-3 border-t border-ink/15 font-bold">
                <span>Total tagihan</span>
                <strong className="text-lg text-ink">{formatRupiah(subtotal + shippingFee)}</strong>
              </div>
              {!isOpen ? (
                <button
                  className="w-full min-h-[44px] flex items-center justify-center rounded-lg bg-[#d6deda] text-gray-500 font-semibold text-sm cursor-not-allowed"
                  type="button"
                  disabled
                >
                  Warung Sedang Tutup
                </button>
              ) : (
                <button
                  className="w-full min-h-[44px] flex items-center justify-center rounded-lg bg-red text-white font-bold text-sm hover:bg-red-dark transition-colors shadow-sm cursor-pointer disabled:opacity-50"
                  type="submit"
                  disabled={submitting || hasUnavailableItems}
                >
                  {submitting ? 'Membuat Pesanan...' : 'Buat Pesanan'}
                </button>
              )}
              <Link className="block mt-3 text-center text-xs sm:text-sm font-semibold text-red hover:underline" to="/keranjang">
                Kembali ke Keranjang
              </Link>
            </aside>
          </form>
        )}
      </main>

      <Footer />
    </div>
  )
}
