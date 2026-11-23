import { useState, useEffect, useCallback, useMemo } from 'react'
import { api } from '../services/api.js'
import { fotoUrl } from '../services/foto.js'
import {
  PhotoPlaceholderIcon,
  AlertTriangleIcon,
  ShoppingBagIcon,
} from './icons.jsx'

function formatTerakhirDiperbarui(date) {
  if (!date) return ''
  const bulan = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
  ]
  const d = date.getDate()
  const m = bulan[date.getMonth()]
  const y = date.getFullYear()
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${d} ${m} ${y}, ${hours}.${minutes}`
}

function ProductThumb({ foto, nama }) {
  const [hasError, setHasError] = useState(false)
  const url = fotoUrl(foto)

  if (!url || hasError) {
    return (
      <div className="w-14 h-14 rounded-xl bg-[#faf3ed] border border-[#f0dccf] flex items-center justify-center text-warung-brown/60 shrink-0" aria-hidden="true">
        <PhotoPlaceholderIcon width={24} height={24} />
      </div>
    )
  }

  return (
    <div className="w-14 h-14 rounded-xl border border-[#f0dccf] overflow-hidden bg-white shrink-0">
      <img
        src={url}
        alt={nama}
        loading="lazy"
        className="w-full h-full object-cover"
        onError={() => setHasError(true)}
      />
    </div>
  )
}

export default function PopularProducts() {
  const [items, setItems] = useState([])
  const [categoryMap, setCategoryMap] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState(null)

  // Ambil data 5 besar produk terlaris dari backend (/laporan/terpopuler)
  const fetchTerpopuler = useCallback(async (isSilent = false) => {
    if (!isSilent) {
      setError('')
    }
    try {
      let data = null
      try {
        data = await api('/laporan/terpopuler')
      } catch (err) {
        if (err.status === 404) {
          data = await api('/laporan/terpopuler.php')
        } else {
          throw err
        }
      }
      setItems(Array.isArray(data) ? data : [])
      setLastUpdated(new Date())
      setError('')
    } catch (err) {
      if (!isSilent) {
        setError(err.message || 'Gagal memuat data barang terpopuler')
      }
    } finally {
      if (!isSilent) {
        setLoading(false)
      }
    }
  }, [])

  // Inisialisasi saat pertama kali komponen dirender
  useEffect(() => {
    let isMounted = true

    // Fetch awal menggunakan promise chain agar tidak memicu render kaskade sinkron
    Promise.allSettled([
      (async () => {
        try {
          return await api('/laporan/terpopuler')
        } catch (err) {
          if (err.status === 404) {
            return await api('/laporan/terpopuler.php')
          }
          throw err
        }
      })(),
      api('/barang/daftar').catch(() => null),
    ]).then(([populerRes, catalogRes]) => {
      if (!isMounted) return

      if (populerRes.status === 'fulfilled') {
        const data = populerRes.value
        setItems(Array.isArray(data) ? data : [])
        setLastUpdated(new Date())
        setError('')
      } else {
        setError(populerRes.reason?.message || 'Gagal memuat data barang terpopuler')
      }

      if (catalogRes.status === 'fulfilled' && Array.isArray(catalogRes.value)) {
        const map = {}
        catalogRes.value.forEach((it) => {
          if (it.id_barang && it.nama_kategori) {
            map[it.id_barang] = it.nama_kategori
          }
        })
        setCategoryMap(map)
      }

      setLoading(false)
    })

    return () => {
      isMounted = false
    }
  }, [])

  // Pembaruan otomatis ketika ada pesanan baru yang selesai:
  // 1. Polling teratur (setiap 5 detik)
  // 2. Saat tab/jendela aktif kembali (focus & visibilitychange)
  // 3. Event listener sistem pesanan
  useEffect(() => {
    const interval = setInterval(() => {
      fetchTerpopuler(true)
    }, 5000)

    const handleFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        fetchTerpopuler(true)
      }
    }

    const handleCustomUpdate = () => {
      fetchTerpopuler(true)
    }

    window.addEventListener('focus', handleFocusOrVisible)
    document.addEventListener('visibilitychange', handleFocusOrVisible)
    window.addEventListener('pesanan_selesai', handleCustomUpdate)
    window.addEventListener('storage', handleCustomUpdate)

    return () => {
      clearInterval(interval)
      window.removeEventListener('focus', handleFocusOrVisible)
      document.removeEventListener('visibilitychange', handleFocusOrVisible)
      window.removeEventListener('pesanan_selesai', handleCustomUpdate)
      window.removeEventListener('storage', handleCustomUpdate)
    }
  }, [fetchTerpopuler])

  // Cari angka penjualan tertinggi untuk penskalaan visual bar chart
  const maxSales = useMemo(() => {
    if (items.length === 0) return 1
    return Math.max(...items.map((it) => Number(it.total_terjual) || 0), 1)
  }, [items])

  // Deteksi barang terpopuler dengan stok menipis (<= 5 pcs) untuk peringatan
  const lowestStockItem = useMemo(() => {
    const lowItems = items.filter((it) => typeof it.stok === 'number' && it.stok <= 5)
    if (lowItems.length === 0) return null
    return [...lowItems].sort((a, b) => a.stok - b.stok)[0]
  }, [items])

  return (
    <section className="my-8" aria-labelledby="popular-heading">
      <header className="mb-4">
        <h2 id="popular-heading" className="text-lg sm:text-xl font-bold text-[#3b1a0f]">
          5 Barang Terpopuler
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          {items.length > 0 && lastUpdated
            ? `Barang paling laku berdasarkan pesanan yang sudah selesai. Diperbarui otomatis, terakhir ${formatTerakhirDiperbarui(
                lastUpdated
              )}.`
            : 'Barang paling laku berdasarkan pesanan yang sudah selesai.'}
        </p>
      </header>

      <div className="bg-white border border-[#f0dccf] rounded-2xl p-4 sm:p-6 shadow-xs">
        {loading ? (
          <div className="py-12 text-center text-sm text-gray-500" role="status">
            <p>Memuat data barang terpopuler...</p>
          </div>
        ) : error ? (
          <div className="py-10 text-center text-red" role="alert">
            <p className="text-sm font-medium">{error}</p>
            <button
              type="button"
              className="mt-3 px-4 py-2 bg-red/10 hover:bg-red/20 text-red text-xs font-semibold rounded-lg transition cursor-pointer"
              onClick={() => fetchTerpopuler(false)}
            >
              Coba Lagi
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-full bg-[#fdf5ee] flex items-center justify-center text-warung-brown mb-3" aria-hidden="true">
              <ShoppingBagIcon width={34} height={34} />
            </div>
            <h3 className="font-bold text-[#3b1a0f] text-base mb-1">Belum ada data penjualan</h3>
            <p className="text-xs sm:text-sm text-gray-500">
              Daftar muncul setelah ada pesanan yang selesai.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#f0dccf]/60">
            {items.slice(0, 5).map((item, index) => {
              const rank = item.peringkat || index + 1
              const totalTerjual = Number(item.total_terjual) || 0
              const percentage = Math.min(100, Math.max(6, (totalTerjual / maxSales) * 100))
              const category =
                item.nama_kategori ||
                categoryMap[item.id_barang] ||
                'Sembako & Kebutuhan'

              return (
                <article
                  key={item.id_barang || index}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3.5 flex-1 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${
                        rank === 1
                          ? 'bg-amber-400 text-amber-950 shadow-xs'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                      aria-label={`Peringkat ${rank}`}
                    >
                      {rank}
                    </span>

                    <ProductThumb
                      foto={item.foto_barang}
                      nama={item.nama_barang}
                    />

                    <div className="flex-1 min-w-0">
                      <h4
                        className="font-bold text-[#3b1a0f] text-sm sm:text-base truncate"
                        title={item.nama_barang}
                      >
                        {item.nama_barang}
                      </h4>
                      <p
                        className="text-xs text-gray-400 truncate mt-0.5"
                        title={category}
                      >
                        {category}
                      </p>
                      <div
                        className="w-full max-w-xs h-2 bg-gray-100 rounded-full overflow-hidden mt-2"
                        role="progressbar"
                        aria-valuenow={totalTerjual}
                        aria-valuemin={0}
                        aria-valuemax={maxSales}
                        aria-label={`Total terjual ${totalTerjual} unit`}
                      >
                        <div
                          className="h-full bg-linear-to-r from-amber-400 to-amber-500 rounded-full transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center pl-10 sm:pl-0 shrink-0">
                    <div className="flex items-baseline gap-1 text-right">
                      <span className="font-extrabold text-[#3b1a0f] text-sm sm:text-base">
                        {totalTerjual}
                      </span>
                      <span className="text-xs text-gray-500">
                        unit terjual
                      </span>
                    </div>

                    <div className="text-xs font-medium text-gray-500 mt-0.5">
                      Stok: {item.stok ?? 0} pcs
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>

      {/* Banner Peringatan Stok Menipis pada Barang Terpopuler */}
      {!loading && !error && lowestStockItem && (
        <aside
          className="mt-3 flex items-start gap-2.5 p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs sm:text-sm text-amber-800"
          role="status"
          aria-live="polite"
        >
          <span className="shrink-0 text-amber-600 mt-0.5" aria-hidden="true">
            <AlertTriangleIcon width={18} height={18} />
          </span>
          <p className="leading-relaxed">
            Jaga stok barang di peringkat atas supaya tidak kehabisan.{' '}
            <strong className="font-semibold">{lowestStockItem.nama_barang}</strong> tinggal {lowestStockItem.stok} pcs.
          </p>
        </aside>
      )}
    </section>
  )
}
