import { useState } from 'react'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import PopularProducts from '../components/PopularProducts.jsx'
import { LockIcon } from '../components/icons.jsx'
import { useWarungStatus } from '../services/warung.js'
import '../styles/layout.css'
import '../styles/dashboard.css'

export default function Dashboard() {
  const [isOpen, updateWarungStatus, loadingStatus] = useWarungStatus()
  const [showModal, setShowModal] = useState(false)
  const [toggling, setToggling] = useState(false)
  const [toggleError, setToggleError] = useState('')

  async function handleToggleClick() {
    if (isOpen) {
      // Jika warung sedang buka dan mau ditutup, minta konfirmasi
      setShowModal(true)
    } else {
      // Jika warung sedang tutup dan mau dibuka, langsung panggil API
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
          <p className="dashboard-subtitle">Atur status warung hari ini.</p>
        </header>

        {/* Status Card Utama */}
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
