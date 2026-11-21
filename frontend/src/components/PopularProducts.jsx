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
      <div className="popular-item__thumb" aria-hidden="true">
        <div className="popular-item__thumb-placeholder">
          <PhotoPlaceholderIcon width={24} height={24} />
        </div>
      </div>
    )
  }

  return (
    <div className="popular-item__thumb">
      <img
        src={url}
        alt={nama}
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
    <section className="popular-section" aria-labelledby="popular-heading">
      <header className="popular-header">
        <h2 id="popular-heading" className="popular-title">
          5 Barang Terpopuler
        </h2>
        <p className="popular-subtitle">
          {items.length > 0 && lastUpdated
            ? `Barang paling laku berdasarkan pesanan yang sudah selesai. Diperbarui otomatis, terakhir ${formatTerakhirDiperbarui(
                lastUpdated
              )}.`
            : 'Barang paling laku berdasarkan pesanan yang sudah selesai.'}
        </p>
      </header>

      <div className="popular-card">
        {loading ? (
          <div className="popular-loading" role="status">
            <p>Memuat data barang terpopuler...</p>
          </div>
        ) : error ? (
          <div className="popular-error" role="alert">
            <p>{error}</p>
            <button
              type="button"
              className="popular-error-btn"
              onClick={() => fetchTerpopuler(false)}
            >
              Coba Lagi
            </button>
          </div>
        ) : items.length === 0 ? (
          /* Empty State (Sesuai Gambar Desain 1) */
          <div className="popular-empty">
            <div className="popular-empty__icon-box" aria-hidden="true">
              <ShoppingBagIcon width={34} height={34} />
            </div>
            <h3 className="popular-empty__title">Belum ada data penjualan</h3>
            <p className="popular-empty__desc">
              Daftar muncul setelah ada pesanan yang selesai.
            </p>
          </div>
        ) : (
          /* Daftar 5 Besar Produk Terlaris (Sesuai Gambar Desain 2) */
          <div className="popular-list">
            {items.slice(0, 5).map((item, index) => {
              const rank = item.peringkat || index + 1
              const totalTerjual = Number(item.total_terjual) || 0
              const percentage = Math.min(100, Math.max(6, (totalTerjual / maxSales) * 100))
              const category =
                item.nama_kategori ||
                categoryMap[item.id_barang] ||
                'Sembako & Kebutuhan'

              return (
                <article key={item.id_barang || index} className="popular-item">
                  <div className="popular-item__left">
                    <span
                      className={`popular-rank-badge ${
                        rank === 1
                          ? 'popular-rank-badge--1'
                          : 'popular-rank-badge--other'
                      }`}
                      aria-label={`Peringkat ${rank}`}
                    >
                      {rank}
                    </span>

                    <ProductThumb
                      foto={item.foto_barang}
                      nama={item.nama_barang}
                    />

                    <div className="popular-item__info">
                      <h4 className="popular-item__name" title={item.nama_barang}>
                        {item.nama_barang}
                      </h4>
                      <p className="popular-item__category" title={category}>
                        {category}
                      </p>
                      <div
                        className="popular-progress"
                        role="progressbar"
                        aria-valuenow={totalTerjual}
                        aria-valuemin={0}
                        aria-valuemax={maxSales}
                        aria-label={`Total terjual ${totalTerjual} unit`}
                      >
                        <div
                          className="popular-progress__bar"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="popular-item__right">
                    <div className="popular-sales">
                      <div className="popular-sales__number">
                        {totalTerjual}
                      </div>
                      <div className="popular-sales__label">
                        unit terjual
                      </div>
                    </div>

                    <div className="popular-stock">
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
          className="popular-alert-banner"
          role="status"
          aria-live="polite"
        >
          <span className="popular-alert-banner__icon" aria-hidden="true">
            <AlertTriangleIcon width={18} height={18} />
          </span>
          <p className="popular-alert-banner__text">
            Jaga stok barang di peringkat atas supaya tidak kehabisan.{' '}
            {lowestStockItem.nama_barang} tinggal {lowestStockItem.stok} pcs.
          </p>
        </aside>
      )}
    </section>
  )
}
