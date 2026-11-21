import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import PopularProducts from '../components/PopularProducts.jsx'
import { LockIcon } from '../components/icons.jsx'
import { useWarungStatus } from '../services/warung.js'
import { getBarangJarangDibeli } from '../services/products.js'
import { fotoUrl } from '../services/foto.js'
import '../styles/layout.css'
import '../styles/dashboard.css'

const BoxIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8a5a3b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </svg>
);

function JdProductThumb({ foto, nama }) {
  const [hasError, setHasError] = useState(false);
  const url = fotoUrl(foto);

  if (!url || hasError) {
    return (
      <div className="jd-icon-box" aria-hidden="true">
        <BoxIcon />
      </div>
    );
  }

  return (
    <div className="jd-icon-box">
      <img
        src={url}
        alt={nama}
        onError={() => setHasError(true)}
      />
    </div>
  );
}

const InfoIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8a5a00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
);

export default function Dashboard() {
  const [isOpen, updateWarungStatus, loadingStatus] = useWarungStatus()
  const [showModal, setShowModal] = useState(false)
  const [toggling, setToggling] = useState(false)
  const [toggleError, setToggleError] = useState('')

  // PPL-20: State untuk barang jarang dibeli
  const [jdItems, setJdItems] = useState([])
  const [jdLoading, setJdLoading] = useState(true)

  useEffect(() => {
    async function loadJdData() {
      setJdLoading(true)
      const data = await getBarangJarangDibeli(5)
      setJdItems(data || [])
      setJdLoading(false)
    }
    loadJdData()
  }, [])

  const maxTerjual = Math.max(...jdItems.map((item) => Number(item.total_terjual || 0)), 1)

  async function handleToggleClick() {
    if (isOpen) {
      setShowModal(true)
    } else {
      setToggling(true)
      setToggleError('')
      try {
        await updateWarungStatus(true)
      } catch (err) {
        setToggleError(err.message)
      } finally {
        setToggling(false)
      }
    }
  }

  async function confirmCloseWarung() {
    setToggling(true)
    setToggleError('')
    setShowModal(false)
    try {
      await updateWarungStatus(false)
    } catch (err) {
      setToggleError(err.message)
    } finally {
      setToggling(false)
    }
  }

  return (
    <div className="page">
      <Navbar showSearch={false} />

      <main className="container dashboard-page">
        <header className="dashboard-header">
          <h1 className="dashboard-title">Dashboard</h1>
          <p className="dashboard-subtitle">Atur status warung hari ini & pantau performa produk.</p>
        </header>

        {/* Status Card Utama (PPL-08) */}
        {loadingStatus ? (
          <p className="dashboard-status-desc" role="status">Memuat status warung...</p>
        ) : (
          <section
            className={`dashboard-status-card ${
              isOpen ? 'dashboard-status-card--open' : 'dashboard-status-card--closed'
            }`}
            aria-live="polite"
          >
            <div className="dashboard-status-info">
              <div className="dashboard-status-title-row">
                <span
                  className={`dashboard-status-dot ${
                    isOpen ? 'dashboard-status-dot--open' : 'dashboard-status-dot--closed'
                  }`}
                  aria-hidden="true"
                />
                <h2
                  className={`dashboard-status-title ${
                    isOpen ? 'dashboard-status-title--open' : 'dashboard-status-title--closed'
                  }`}
                >
                  {isOpen ? 'Warung BUKA' : 'Warung TUTUP'}
                </h2>
              </div>
              <p className="dashboard-status-desc">
                {isOpen
                  ? 'Pembeli bisa melihat katalog dan membuat pesanan.'
                  : 'Pembeli hanya bisa melihat katalog. Pemesanan dikunci sampai warung dibuka lagi.'}
              </p>
              {toggleError && <p className="dashboard-status-desc" role="alert" style={{ color: '#e74c3c', marginTop: 8 }}>{toggleError}</p>}
            </div>

            <div className="dashboard-toggle-container">
              <button
                type="button"
                role="switch"
                aria-checked={isOpen}
                aria-label={`Ubah status warung, saat ini warung ${isOpen ? 'Buka' : 'Tutup'}`}
                className={`dashboard-toggle-switch ${
                  isOpen ? 'dashboard-toggle-switch--open' : 'dashboard-toggle-switch--closed'
                }`}
                onClick={handleToggleClick}
                disabled={toggling}
              >
                <span className="dashboard-toggle-knob" />
              </button>
              <span className="dashboard-toggle-label">{toggling ? 'Memproses...' : isOpen ? 'Buka' : 'Tutup'}</span>
            </div>
          </section>
        )}

        {/* 2 Info Cards */}
        <section className="dashboard-rules-grid">
          <article className="dashboard-rule-card">
            <h3>Saat warung buka</h3>
            <ul>
              <li>Katalog tampil normal</li>
              <li>Pembeli bisa menambah ke keranjang dan checkout</li>
            </ul>
          </article>

          <article className="dashboard-rule-card">
            <h3>Saat warung tutup</h3>
            <ul>
              <li>Katalog menampilkan banner &ldquo;Warung Sedang Tutup&rdquo;</li>
              <li>Tombol keranjang dan checkout dinonaktifkan</li>
            </ul>
          </article>
        </section>

        {/* 5 Barang Terpopuler (PPL-19) */}
        <PopularProducts />

        {/* 5 Barang Jarang Dibeli (PPL-20) */}
        <section className="jd-section">
          <div className="jd-container" style={{ padding: 0 }}>
            <div className="jd-header">
              <h2 className="jd-title">5 Barang Jarang Dibeli</h2>
              <p className="jd-subtitle">
                Barang dengan penjualan paling sedikit, termasuk yang belum pernah terjual. Bahan evaluasi stok warung.
              </p>
            </div>

            <div className="jd-card">
              {jdLoading ? (
                <div className="jd-empty">Memuat data barang...</div>
              ) : jdItems.length === 0 ? (
                <div className="jd-empty">Belum ada data barang jarang dibeli.</div>
              ) : (
                jdItems.map((item, index) => {
                  const terjual = Number(item.total_terjual || 0)
                  const stok = Number(item.stok || 0)
                  const progressWidth = terjual > 0 ? Math.min((terjual / maxTerjual) * 100, 100) : 0

                  return (
                    <div className="jd-row" key={item.id_barang || index}>
                      <div className="jd-rank">{index + 1}</div>

                      <JdProductThumb foto={item.foto_barang} nama={item.nama_barang} />

                      <div className="jd-info">
                        <div className="jd-name">{item.nama_barang}</div>
                        <div className="jd-category">{item.nama_kategori || 'Umum'}</div>
                        <div className="jd-progress-track">
                          <div
                            className="jd-progress-fill"
                            style={{ width: `${progressWidth}%` }}
                          />
                        </div>
                      </div>

                      <div className="jd-sold">
                        <span className="jd-sold-count">{terjual}</span>
                        <span className="jd-sold-label">unit terjual</span>
                      </div>

                      <div className="jd-stock">
                        {stok <= 0 ? (
                          <span className="jd-badge-empty">
                            <span className="jd-dot" />
                            Stok Habis
                          </span>
                        ) : (
                          <span className="jd-stock-text">Stok: {stok} pcs</span>
                        )}
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            <div className="jd-tip">
              <InfoIcon />
              <p className="jd-tip-text">
                Pertimbangkan promo atau kurangi stok untuk barang yang belum pernah terjual.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Modal Dialog Konfirmasi Tutup Warung */}
      {showModal && (
        <div
          className="dashboard-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dashboard-modal-title"
          onClick={() => setShowModal(false)}
        >
          <div
            className="dashboard-modal-box"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="dashboard-modal-icon" aria-hidden="true">
              <LockIcon width={22} height={22} />
            </div>
            <h3 id="dashboard-modal-title" className="dashboard-modal-title">
              Tutup warung sekarang?
            </h3>
            <p className="dashboard-modal-desc">
              Pembeli tidak bisa membuat pesanan baru sampai kamu membuka warung lagi. Pesanan yang sudah masuk tetap bisa diproses.
            </p>
            <div className="dashboard-modal-actions">
              <button
                type="button"
                className="dashboard-modal-btn dashboard-modal-btn--cancel"
                onClick={() => setShowModal(false)}
              >
                Batal
              </button>
              <button
                type="button"
                className="dashboard-modal-btn dashboard-modal-btn--confirm"
                onClick={confirmCloseWarung}
              >
                Ya, Tutup Warung
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
