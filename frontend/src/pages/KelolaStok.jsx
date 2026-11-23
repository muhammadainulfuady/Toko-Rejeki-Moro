import { useState, useEffect, useMemo } from 'react'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import { api } from '../services/api.js'
import { SearchIcon, PhotoPlaceholderIcon, CheckIcon } from '../components/icons.jsx'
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
    <div className="min-h-screen flex flex-col bg-cream/30">
      <Navbar showSearch={false} />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12">
        {/* Outer Card Wrapper */}
        <div className="bg-[#fcf7f3] border border-[#f0dccf] rounded-3xl p-5 sm:p-8 shadow-xs">
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#3b1a0f] tracking-tight">Kelola Stok</h1>
            <p className="text-sm sm:text-base text-gray-500 mt-1">
              Lihat stok barang dan tambah stok saat barang baru masuk.
            </p>
          </div>

          {/* Success Banner */}
          {bannerNotice && (
            <div className="mb-6 flex items-center justify-between gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-sm font-medium animate-in fade-in">
              <div className="flex items-center gap-2.5">
                <span className="text-emerald-600"><CheckIcon /></span>
                <span>{bannerNotice}</span>
              </div>
              <button
                type="button"
                className="text-emerald-600 hover:text-emerald-900 text-lg font-bold cursor-pointer"
                onClick={() => setBannerNotice(null)}
                aria-label="Tutup notifikasi"
              >
                &times;
              </button>
            </div>
          )}

          {/* Search & Category Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <SearchIcon />
              </span>
              <input
                type="text"
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#f0dccf] rounded-xl text-sm text-[#3b1a0f] placeholder-gray-400 focus:outline-none focus:border-warung-brown transition shadow-xs"
                placeholder="Cari nama barang..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setCurrentPage(1)
                }}
              />
            </div>

            <select
              className="px-4 py-2.5 bg-white border border-[#f0dccf] rounded-xl text-sm font-medium text-[#3b1a0f] focus:outline-none focus:border-warung-brown transition cursor-pointer shadow-xs"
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
          <div className="bg-white border border-[#f0dccf] rounded-2xl shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead className="bg-[#faf3ed] border-b border-[#f0dccf] text-xs font-bold text-warung-brown uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4 sm:px-6">Barang</th>
                    <th className="py-3.5 px-4 sm:px-6">Kategori</th>
                    <th className="py-3.5 px-4 sm:px-6">Stok</th>
                    <th className="py-3.5 px-4 sm:px-6">Status</th>
                    <th className="py-3.5 px-4 sm:px-6 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0dccf]/60 text-[#3b1a0f]">
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="text-center py-10 text-warung-brown font-medium">
                        Memuat data stok barang...
                      </td>
                    </tr>
                  ) : paginatedItems.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-10 text-gray-500 font-medium">
                        Barang tidak ditemukan.
                      </td>
                    </tr>
                  ) : (
                    paginatedItems.map((item) => {
                      const isAvailable = item.stok > 0

                      return (
                        <tr key={item.id_barang} className="hover:bg-[#fdfaf7] transition">
                          {/* Barang */}
                          <td className="py-3.5 px-4 sm:px-6">
                            <div className="flex items-center gap-3">
                              {item.foto_barang ? (
                                <img
                                  src={fotoUrl(item.foto_barang)}
                                  alt={item.nama_barang}
                                  loading="lazy"
                                  className="w-11 h-11 rounded-lg object-cover border border-[#f0dccf] shrink-0"
                                  onError={(e) => {
                                    e.target.style.display = 'none'
                                  }}
                                />
                              ) : (
                                <div className="w-11 h-11 rounded-lg bg-[#faf3ed] border border-[#f0dccf] flex items-center justify-center text-warung-brown/60 shrink-0">
                                  <PhotoPlaceholderIcon />
                                </div>
                              )}
                              <span className="font-semibold text-[#3b1a0f] text-sm">
                                {item.nama_barang}
                              </span>
                            </div>
                          </td>

                          {/* Kategori */}
                          <td className="py-3.5 px-4 sm:px-6">
                            <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#f0dccf]/40 text-warung-brown text-xs font-semibold">
                              {item.nama_kategori || 'Sembako'}
                            </span>
                          </td>

                          {/* Stok */}
                          <td className="py-3.5 px-4 sm:px-6 font-bold text-sm">
                            {item.stok} pcs
                          </td>

                          {/* Status */}
                          <td className="py-3.5 px-4 sm:px-6">
                            {isAvailable ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                                <span>Tersedia</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
                                <span>Stok Habis</span>
                              </span>
                            )}
                          </td>

                          {/* Aksi */}
                          <td className="py-3.5 px-4 sm:px-6 text-center">
                            <button
                              type="button"
                              className="px-3.5 py-1.5 bg-red hover:bg-primary text-white text-xs font-semibold rounded-lg transition shadow-xs cursor-pointer"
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
            <div className="p-4 sm:px-6 bg-[#faf3ed]/50 border-t border-[#f0dccf] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-gray-500">
              <span>
                Menampilkan {paginatedItems.length} dari {filteredItems.length} barang
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="px-3 py-1.5 rounded-lg border border-[#f0dccf] bg-white font-medium hover:bg-cream transition disabled:opacity-40 cursor-pointer"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  Sebelumnya
                </button>

                <span className="px-2 font-medium">
                  Hal {currentPage} dari {totalPages}
                </span>

                <button
                  type="button"
                  className="px-3 py-1.5 rounded-lg border border-[#f0dccf] bg-white font-medium hover:bg-cream transition disabled:opacity-40 cursor-pointer"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4" onClick={() => setModalOpen(false)}>
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#f0dccf] animate-in fade-in zoom-in-95" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4">
              <h2 className="text-xl font-bold text-[#3b1a0f]">Tambah Stok</h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Masukkan jumlah barang yang baru masuk.
              </p>
            </div>

            <form onSubmit={handleSaveStock} className="space-y-4">
              {/* Product Chip */}
              <div className="flex items-center gap-3 p-3 bg-[#faf3ed]/60 rounded-xl border border-[#f0dccf]">
                {selectedItem.foto_barang ? (
                  <img
                    src={fotoUrl(selectedItem.foto_barang)}
                    alt={selectedItem.nama_barang}
                    className="w-12 h-12 rounded-lg object-cover border border-[#f0dccf] shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-lg bg-[#faf3ed] border border-[#f0dccf] flex items-center justify-center text-warung-brown/60 shrink-0">
                    <PhotoPlaceholderIcon />
                  </div>
                )}
                <div>
                  <span className="font-bold text-[#3b1a0f] text-sm block">
                    {selectedItem.nama_barang}
                  </span>
                  <span className="text-xs text-gray-500">
                    Stok saat ini: <strong className="text-warung-brown font-semibold">{selectedItem.stok} pcs</strong>
                  </span>
                </div>
              </div>

              {/* Jumlah Barang Masuk */}
              <div>
                <label className="block text-xs font-bold text-[#3b1a0f] mb-1.5">Jumlah barang masuk</label>
                <input
                  type="number"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#f0dccf] rounded-xl text-sm font-semibold text-[#3b1a0f] focus:outline-none focus:border-warung-brown transition"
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
              <div className="flex items-center justify-between p-3 bg-cream/40 rounded-xl border border-[#e8d2c4] text-xs sm:text-sm">
                <span className="text-gray-600 font-medium">Stok setelah ditambah</span>
                <span className="font-extrabold text-[#3b1a0f]">
                  {Number(selectedItem.stok) + (Number(addedAmount) || 0)} pcs
                </span>
              </div>

              {/* Notice Banner */}
              <div className="flex items-start gap-2 p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800">
                <span className="text-emerald-600 shrink-0 mt-0.5"><CheckIcon /></span>
                <span>Barang akan kembali tampil dan bisa dipesan di katalog.</span>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  className="flex-1 py-2.5 px-4 rounded-xl border border-[#e5d5c8] text-warung-brown font-semibold text-sm hover:bg-cream transition cursor-pointer"
                  onClick={() => setModalOpen(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 rounded-xl bg-red hover:bg-primary text-white font-semibold text-sm transition shadow-xs disabled:opacity-50 cursor-pointer"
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
