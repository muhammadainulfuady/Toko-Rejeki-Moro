import { useState, useEffect, useMemo } from 'react'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import { api } from '../services/api.js'
import { SearchIcon, PhotoPlaceholderIcon, CheckIcon } from '../components/icons.jsx'
import '../styles/layout.css'
import '../styles/kelolaStok.css'
import { fotoUrl } from '../services/foto.js'

export default function KelolaStok() {
  // Data states
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  // Filter states
  const [search, setSearch] = useState('')
  const [selectedKategori, setSelectedKategori] = useState('Semua Kategori')

  // Pagination states (6 barang per halaman sesuai screenshot)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 6

  // Banner notification state
  const [bannerNotice, setBannerNotice] = useState(null)

  // Modal states
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState(null)
  const [addedAmount, setAddedAmount] = useState(20)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Fetch data from backend
  async function loadData() {
    setLoading(true)
    try {
      const [barangData, kategoriData] = await Promise.all([
        api('/barang/daftar'),
        api('/kategori/daftar'),
      ])
      setItems(barangData || [])
      setCategories(kategoriData || [])
    } catch (err) {
      console.error('Gagal mengambil data stok:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // Filter items based on search and category
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      // Search filter
      if (search.trim()) {
        const q = search.toLowerCase()
        const matchesName = item.nama_barang.toLowerCase().includes(q)
        if (!matchesName) return false
      }

      // Category filter
      if (
        selectedKategori !== 'Semua Kategori' &&
        item.nama_kategori !== selectedKategori
      ) {
        return false
      }

      return true
    })
  }, [items, search, selectedKategori])

  // Pagination calculations
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / itemsPerPage))
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    return filteredItems.slice(start, start + itemsPerPage)
  }, [filteredItems, currentPage, itemsPerPage])

  // Open modal Tambah Stok
  function handleOpenModal(item) {
    setSelectedItem(item)
    setAddedAmount(20)
    setModalOpen(true)
  }

  // Submit stock update
  async function handleSaveStock(e) {
    e.preventDefault()
    if (!selectedItem) return

    const qtyToAdd = Math.max(1, Number(addedAmount) || 0)
    const newTotalStock = Number(selectedItem.stok) + qtyToAdd

    setIsSubmitting(true)
    try {
      await api('/barang/ubah', {
        method: 'PUT',
        body: {
          id_barang: selectedItem.id_barang,
          nama_barang: selectedItem.nama_barang,
          id_kategori: selectedItem.id_kategori,
          harga: selectedItem.harga,
          stok: newTotalStock,
        },
      })

      // Show success notification banner at top
      setBannerNotice(
        `Stok ${selectedItem.nama_barang} bertambah ${qtyToAdd} pcs. Barang kembali tersedia di katalog.`
      )

      // Close modal & reload data
      setModalOpen(false)
      loadData()
    } catch (err) {
      alert(err.message || 'Gagal menambahkan stok barang.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="kelola-stok-page">
      <Navbar showSearch={false} />

      <main className="kelola-stok-container">
        {/* Outer Card Wrapper */}
        <div className="kelola-stok-outer-card">
          <div className="kelola-stok-header">
            <h1 className="kelola-stok-title">Kelola Stok</h1>
            <p className="kelola-stok-desc">
              Lihat stok barang dan tambah stok saat barang baru masuk.
            </p>
          </div>

          {/* Success Banner */}
          {bannerNotice && (
            <div className="stok-success-banner">
              <div className="stok-success-banner__text">
                <CheckIcon />
                <span>{bannerNotice}</span>
              </div>
              <button
                type="button"
                className="stok-success-banner__close"
                onClick={() => setBannerNotice(null)}
                aria-label="Tutup notifikasi"
              >
                &times;
              </button>
            </div>
          )}

          {/* Search & Category Filter */}
          <div className="stok-filter-bar">
            <div className="stok-search-box">
              <span className="stok-search-box__icon">
                <SearchIcon />
              </span>
              <input
                type="text"
                className="stok-search-box__input"
                placeholder="Cari nama barang..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setCurrentPage(1)
                }}
              />
            </div>

            <select
              className="stok-category-select"
              value={selectedKategori}
              onChange={(e) => {
                setSelectedKategori(e.target.value)
                setCurrentPage(1)
              }}
            >
              <option value="Semua Kategori">Semua Kategori</option>
              {categories.map((k) => (
                <option key={k.id_kategori} value={k.nama_kategori}>
                  {k.nama_kategori}
                </option>
              ))}
            </select>
          </div>

          {/* White Table Card */}
          <div className="stok-table-card">
            <div className="stok-table-responsive">
              <table className="stok-table">
                <thead>
                  <tr>
                    <th>Barang</th>
                    <th>Kategori</th>
                    <th>Stok</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'center' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', padding: '36px 0', color: '#7a5c45' }}>
                        Memuat data stok barang...
                      </td>
                    </tr>
                  ) : paginatedItems.length === 0 ? (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', padding: '36px 0', color: '#7a5c45' }}>
                        Barang tidak ditemukan.
                      </td>
                    </tr>
                  ) : (
                    paginatedItems.map((item) => {
                      const isAvailable = item.stok > 0

                      return (
                        <tr key={item.id_barang}>
                          {/* Barang */}
                          <td>
                            <div className="stok-product-cell">
                              {item.foto_barang ? (
                                <img
                                  src={fotoUrl(item.foto_barang)}
                                  alt={item.nama_barang}
                                  className="stok-product-thumb"
                                  onError={(e) => {
                                    e.target.style.display = 'none'
                                  }}
                                />
                              ) : (
                                <div className="stok-product-thumb-placeholder">
                                  <PhotoPlaceholderIcon />
                                </div>
                              )}
                              <span className="stok-product-name">
                                {item.nama_barang}
                              </span>
                            </div>
                          </td>

                          {/* Kategori */}
                          <td>
                            <span className="stok-category-badge">
                              {item.nama_kategori || 'Sembako'}
                            </span>
                          </td>

                          {/* Stok */}
                          <td>
                            <span className="stok-quantity-text">
                              {item.stok}pcs
                            </span>
                          </td>

                          {/* Status */}
                          <td>
                            {isAvailable ? (
                              <span className="stok-status-pill stok-status-pill--available">
                                <span className="stok-status-pill__dot" />
                                <span>Tersedia</span>
                              </span>
                            ) : (
                              <span className="stok-status-pill stok-status-pill--empty">
                                <span className="stok-status-pill__dot" />
                                <span>Stok Habis</span>
                              </span>
                            )}
                          </td>

                          {/* Aksi */}
                          <td style={{ textAlign: 'center' }}>
                            <button
                              type="button"
                              className="btn-tambah-stok"
                              onClick={() => handleOpenModal(item)}
                            >
                              + Tambah Stok
                            </button>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="stok-table-footer">
              <span>
                Menampilkan {paginatedItems.length} dari {filteredItems.length} barang
              </span>

              <div className="stok-pagination">
                <button
                  type="button"
                  className="stok-pagination__btn"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  Sebelumnya
                </button>

                <span className="stok-pagination__info">
                  Hal {currentPage} dari {totalPages}
                </span>

                <button
                  type="button"
                  className="stok-pagination__btn"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                >
                  Selanjutnya
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* MODAL TAMBAH STOK (SECTION - TAMBAH STOK) */}
      {modalOpen && selectedItem && (
        <div className="modal-stok-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-stok-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-stok-header">
              <h2 className="modal-stok-title">Tambah Stok</h2>
              <p className="modal-stok-subtitle">
                Masukkan jumlah barang yang baru masuk.
              </p>
            </div>

            <form onSubmit={handleSaveStock}>
              {/* Product Chip */}
              <div className="modal-stok-product-chip">
                {selectedItem.foto_barang ? (
                  <img
                    src={fotoUrl(selectedItem.foto_barang)}
                    alt={selectedItem.nama_barang}
                    className="modal-stok-product-thumb"
                  />
                ) : (
                  <div className="modal-stok-product-thumb" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <PhotoPlaceholderIcon />
                  </div>
                )}
                <div className="modal-stok-product-meta">
                  <span className="modal-stok-product-name">
                    {selectedItem.nama_barang}
                  </span>
                  <span className="modal-stok-product-current">
                    Stok saat ini: {selectedItem.stok} pcs
                  </span>
                </div>
              </div>

              {/* Jumlah Barang Masuk */}
              <div className="modal-stok-field">
                <label className="modal-stok-label">Jumlah barang masuk</label>
                <input
                  type="number"
                  className="modal-stok-input"
                  min="1"
                  value={addedAmount}
                  onChange={(e) =>
                    setAddedAmount(Math.max(1, parseInt(e.target.value, 10) || 0))
                  }
                  required
                  autoFocus
                />
              </div>

              {/* Calculation Preview */}
              <div className="modal-stok-calc-box">
                <span className="modal-stok-calc-label">Stok setelah ditambah</span>
                <span className="modal-stok-calc-val">
                  {Number(selectedItem.stok) + (Number(addedAmount) || 0)} pcs
                </span>
              </div>

              {/* Notice Banner */}
              <div className="modal-stok-notice">
                <CheckIcon />
                <span>Barang akan kembali tampil dan bisa dipesan di katalog.</span>
              </div>

              {/* Action Buttons */}
              <div className="modal-stok-actions">
                <button
                  type="button"
                  className="btn-modal-batal"
                  onClick={() => setModalOpen(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn-modal-simpan"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Stok'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}
