import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import WarungClosedBanner from '../components/WarungClosedBanner.jsx'
import { CartIcon, PhotoPlaceholderIcon, TrashIcon, TruckIcon } from '../components/icons.jsx'
import { getCart, getCartCount, removeCartItem, updateCartItem } from '../services/cart.js'
import { getProducts } from '../services/products.js'
import { useWarungStatus } from '../services/warung.js'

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
    <div className="min-h-screen flex flex-col">
      <Navbar cartCount={itemCount} />

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-6 pt-6 pb-4">
        <header className="mb-5">
          <h1 className="m-0 text-ink text-2xl sm:text-3xl font-extrabold">Keranjang Belanja</h1>
          <p className="mt-1 text-sm sm:text-base text-muted">Periksa barang dan jumlahnya sebelum checkout.</p>
        </header>

        {!isOpen && <WarungClosedBanner />}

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
        ) : cart.items.length === 0 ? (
          <section className="min-h-[300px] flex flex-col items-center justify-center p-8 text-center bg-white border border-line rounded-2xl">
            <div className="w-[76px] h-[76px] grid place-items-center mb-3 rounded-full bg-peach text-red">
              <CartIcon />
            </div>
            <h2 className="m-0 text-ink text-xl font-bold">Keranjangmu masih kosong</h2>
            <p className="mt-1.5 mb-4 text-sm text-muted">Pilih barang dari katalog, lalu masukkan ke keranjang.</p>
            <Link
              className="inline-flex items-center justify-center min-h-[42px] px-5 rounded-lg bg-red text-white text-sm font-bold hover:bg-red-dark transition-colors"
              to="/#daftar-barang"
            >
              Lihat Daftar Barang
            </Link>
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(280px,0.95fr)] items-start gap-6">
            <div className="min-w-0">
              {actionError && (
                <p className="p-3 mb-3 border border-[#ffd1d1] rounded-lg bg-[#fff5f5] text-red text-sm" role="alert">
                  {actionError}
                </p>
              )}
              <section className="overflow-hidden border border-line rounded-2xl bg-white divide-y divide-[#f4e8e1]" aria-label="Barang di keranjang">
                {cart.items.map((item) => (
                  <article className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 p-4 min-h-[100px]" key={item.id}>
                    <div className="shrink-0 w-16 h-16 sm:w-[72px] sm:h-[72px] grid place-items-center overflow-hidden rounded-xl bg-[#f5f0ec] text-[#cbb7aa]">
                      {item.image ? (
                        <img src={item.image} alt="" loading="lazy" className="w-full h-full object-cover" />
                      ) : (
                        <PhotoPlaceholderIcon />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="inline-block py-0.5 px-2 rounded bg-[#f7e6dc] text-ink text-[0.7rem] font-medium mb-1">
                        {item.kategori}
                      </span>
                      <h2 className="m-0 text-sm sm:text-base font-semibold text-ink line-clamp-1">{item.nama}</h2>
                      <p className="m-0 mt-0.5 text-xs text-muted">{formatRupiah(item.harga)} / pcs</p>
                      <p className="m-0 text-xs text-muted">Stok: {item.stok}</p>
                      {!item.tersedia && (
                        <p className="mt-1 text-xs text-red font-medium">Jumlah melebihi stok tersedia.</p>
                      )}
                    </div>
                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end mt-2 sm:mt-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#f4e8e1]">
                      <div className="flex items-center border border-[#e6ddd8] rounded-lg overflow-hidden h-[34px]" aria-label={`Jumlah ${item.nama}`}>
                        <button
                          type="button"
                          className="w-8 h-full grid place-items-center bg-white text-ink font-bold hover:bg-gray-100 disabled:bg-[#f2f0ef] disabled:text-[#b6aaa3] disabled:cursor-not-allowed"
                          aria-label={`Kurangi ${item.nama}`}
                          disabled={updating}
                          onClick={() => updateQuantity(item, item.quantity - 1)}
                        >
                          −
                        </button>
                        <span className="w-9 h-full grid place-items-center text-xs sm:text-sm font-bold text-ink border-x border-[#e6ddd8]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="w-8 h-full grid place-items-center bg-white text-ink font-bold hover:bg-gray-100 disabled:bg-[#f2f0ef] disabled:text-[#b6aaa3] disabled:cursor-not-allowed"
                          aria-label={`Tambah ${item.nama}`}
                          disabled={updating || item.quantity >= item.stok || !item.tersedia}
                          onClick={() => updateQuantity(item, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      <strong className="text-red text-sm sm:text-base font-bold whitespace-nowrap min-w-[80px] text-right">
                        {formatRupiah(item.subtotal)}
                      </strong>
                      <button
                        className="p-1.5 text-red hover:text-red-dark transition-colors cursor-pointer"
                        type="button"
                        aria-label={`Hapus ${item.nama} dari keranjang`}
                        disabled={updating}
                        onClick={() => updateQuantity(item, 0)}
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </article>
                ))}
              </section>
            </div>

            <aside className="p-5 sm:p-6 rounded-2xl bg-peach text-ink order-first lg:order-last shadow-sm">
              <h2 className="m-0 mb-3.5 text-lg font-bold">Ringkasan Belanja</h2>
              <div className="flex items-center justify-between gap-2.5 mb-3 text-xs sm:text-sm">
                <span>Jumlah barang</span>
                <strong className="text-right">{itemCount} pcs ({cart.items.length} jenis)</strong>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-[#f9e8dd] text-xs">
                <TruckIcon />
                <span>Ongkos kirim dihitung saat checkout.</span>
              </div>
              <div className="flex items-center justify-between gap-2.5 my-3.5 pt-3 border-t border-ink/15">
                <span className="text-sm font-semibold">Subtotal</span>
                <strong className="text-lg font-bold text-ink">{formatRupiah(cart.totalSubtotal)}</strong>
              </div>
              {!isOpen ? (
                <button
                  className="w-full min-h-[44px] flex items-center justify-center rounded-lg bg-[#d6deda] text-gray-500 font-semibold text-sm cursor-not-allowed"
                  type="button"
                  disabled
                >
                  Warung Sedang Tutup
                </button>
              ) : hasUnavailableItems ? (
                <p className="p-2.5 border border-[#ffd1d1] rounded-lg bg-[#fff5f5] text-red text-xs font-medium" role="alert">
                  Perbarui jumlah atau hapus barang yang stoknya tidak mencukupi sebelum checkout.
                </p>
              ) : (
                <button
                  className="w-full min-h-[44px] flex items-center justify-center rounded-lg bg-red text-white font-bold text-sm hover:bg-red-dark transition-colors shadow-sm cursor-pointer"
                  type="button"
                  onClick={() => navigate('/checkout')}
                >
                  Lanjut ke Checkout
                </button>
              )}
              <Link className="block mt-3 text-center text-xs sm:text-sm font-semibold text-red hover:underline" to="/#daftar-barang">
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
