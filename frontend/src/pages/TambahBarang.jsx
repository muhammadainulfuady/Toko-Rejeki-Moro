import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import {
  ChevronDownIcon,
  PhotoPlaceholderIcon,
  CloudUploadIcon,
  SaveIcon,
} from '../components/icons.jsx'
import { CATEGORIES } from '../services/products.js'
import '../styles/layout.css'
import '../styles/tambahBarang.css'

export default function TambahBarang() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  // Opsi kategori tanpa 'Semua'
  const categoryOptions = CATEGORIES.filter((c) => c !== 'Semua')

  // Form states
  const [formData, setFormData] = useState({
    nama: '',
    kategori: '',
    harga: '0',
    stok: '0',
    berat: '',
    deskripsi: '',
    status: 'aktif', // 'aktif' | 'non-aktif'
  })

  const [fotoFile, setFotoFile] = useState(null)
  const [fotoPreview, setFotoPreview] = useState(null)
  const [feedback, setFeedback] = useState(null) // { type: 'success' | 'error', message: '' }
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (feedback) setFeedback(null)
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return

    // Validasi tipe file
    if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
      setFeedback({
        type: 'error',
        message: 'Format file tidak didukung. Harap pilih gambar format JPG atau PNG.',
      })
      return
    }

    // Validasi ukuran file (maks 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setFeedback({
        type: 'error',
        message: 'Ukuran foto melebihi batas maksimal 2 MB.',
      })
      return
    }

    setFotoFile(file)
    setFotoPreview(URL.createObjectURL(file))
    setFeedback(null)
  }

  function handleDrop(e) {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (file) {
      handleFileChange({ target: { files: [file] } })
    }
  }

  function handleSubmit(e) {
    e.preventDefault()

    // Validasi kolom wajib
    if (!formData.nama.trim()) {
      setFeedback({ type: 'error', message: 'Nama barang wajib diisi.' })
      return
    }
    if (!formData.kategori) {
      setFeedback({ type: 'error', message: 'Kategori wajib dipilih.' })
      return
    }
    if (!formData.harga || Number(formData.harga) < 0) {
      setFeedback({ type: 'error', message: 'Harga jual harus berupa nominal yang valid.' })
      return
    }
    if (formData.stok === '' || Number(formData.stok) < 0) {
      setFeedback({ type: 'error', message: 'Stok awal tidak boleh bernilai negatif.' })
      return
    }
    if (!formData.berat || Number(formData.berat) <= 0) {
      setFeedback({ type: 'error', message: 'Berat barang (gram) wajib diisi dengan benar.' })
      return
    }

    setIsSubmitting(true)

    // Simulasi penyimpanan data barang pada sisi frontend
    setTimeout(() => {
      setIsSubmitting(false)
      setFeedback({
        type: 'success',
        message: `Barang "${formData.nama}" berhasil disimpan ke sistem!`,
      })

      // Reset form setelah berhasil
      setFormData({
        nama: '',
        kategori: '',
        harga: '0',
        stok: '0',
        berat: '',
        deskripsi: '',
        status: 'aktif',
      })
      setFotoFile(null)
      if (fotoPreview) {
        URL.revokeObjectURL(fotoPreview)
        setFotoPreview(null)
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }, 600)
  }

  function handleBatal() {
    navigate(-1)
  }

  return (
    <div className="page tambah-barang-page">
      <Navbar showSearch={false} />

      <main className="container tambah-barang-main">
        <div className="tambah-barang-container">
          <div className="tambah-barang-header">
            <h1 className="tambah-barang-header__title">Tambah Barang</h1>
            <p className="tambah-barang-header__subtitle">
              Isi informasi lengkap produk yang akan dijual di toko sesuai katalog inventaris.
            </p>
          </div>

          <div className="tambah-barang-card">
            <form onSubmit={handleSubmit} className="tambah-barang-form" noValidate>
              {feedback && (
                <div className={`form-feedback form-feedback--${feedback.type}`}>
                  <span>{feedback.message}</span>
                  <button
                    type="button"
                    onClick={() => setFeedback(null)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}
                    aria-label="Tutup notifikasi"
                  >
                    ×
                  </button>
                </div>
              )}

              {/* Nama Barang */}
              <div className="form-group">
                <div className="form-group__label-row">
                  <label htmlFor="namaBarang" className="form-group__label">
                    Nama Barang <span className="form-group__required">*</span>
                  </label>
                  <span className="form-group__hint">Maks. 150 karakter</span>
                </div>
                <input
                  id="namaBarang"
                  type="text"
                  maxLength={150}
                  className="form-input"
                  placeholder="Contoh: Beras Pulen Rojo Lele 5 Kg"
                  value={formData.nama}
                  onChange={(e) => handleChange('nama', e.target.value)}
                />
              </div>

              {/* Kategori & Harga Jual */}
              <div className="form-row--two-cols">
                <div className="form-group">
                  <label htmlFor="kategoriBarang" className="form-group__label">
                    Kategori <span className="form-group__required">*</span>
                  </label>
                  <div className="select-wrapper">
                    <select
                      id="kategoriBarang"
                      className="form-select"
                      value={formData.kategori}
                      onChange={(e) => handleChange('kategori', e.target.value)}
                    >
                      <option value="">Pilih kategori</option>
                      {categoryOptions.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <div className="select-wrapper__icon">
                      <ChevronDownIcon />
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="hargaJual" className="form-group__label">
                    Harga Jual <span className="form-group__required">*</span>
                  </label>
                  <div className="form-input-group">
                    <span className="form-input-group__prefix">Rp</span>
                    <input
                      id="hargaJual"
                      type="number"
                      min="0"
                      className="form-input-group__input"
                      value={formData.harga}
                      onChange={(e) => handleChange('harga', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Stok Awal & Berat (Gram) */}
              <div className="form-row--two-cols">
                <div className="form-group">
                  <label htmlFor="stokAwal" className="form-group__label">
                    Stok Awal <span className="form-group__required">*</span>
                  </label>
                  <div className="form-input-group">
                    <input
                      id="stokAwal"
                      type="number"
                      min="0"
                      className="form-input-group__input"
                      value={formData.stok}
                      onChange={(e) => handleChange('stok', e.target.value)}
                    />
                    <span className="form-input-group__suffix">pcs</span>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="beratBarang" className="form-group__label">
                    Berat (Gram) <span className="form-group__required">*</span>
                  </label>
                  <div className="form-input-group">
                    <input
                      id="beratBarang"
                      type="number"
                      min="0"
                      className="form-input-group__input"
                      placeholder="Contoh: 1000"
                      value={formData.berat}
                      onChange={(e) => handleChange('berat', e.target.value)}
                    />
                    <span className="form-input-group__suffix">gram</span>
                  </div>
                </div>
              </div>

              {/* Deskripsi Barang */}
              <div className="form-group">
                <div className="form-group__label-row">
                  <label htmlFor="deskripsiBarang" className="form-group__label">
                    Deskripsi Barang
                  </label>
                  <span className="form-group__hint">Opsional</span>
                </div>
                <textarea
                  id="deskripsiBarang"
                  rows={4}
                  className="form-textarea"
                  placeholder="Tuliskan keterangan detail barang, varian, masa kedaluwarsa, atau anjuran penyimpanan..."
                  value={formData.deskripsi}
                  onChange={(e) => handleChange('deskripsi', e.target.value)}
                />
              </div>

              {/* Status Penjualan Barang */}
              <div className="form-group">
                <label className="form-group__label">
                  Status Penjualan Barang <span className="form-group__required">*</span>
                </label>
                <div className="status-options-grid">
                  <div
                    className={`status-card ${
                      formData.status === 'aktif' ? 'status-card--active' : ''
                    }`}
                    onClick={() => handleChange('status', 'aktif')}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === ' ' || e.key === 'Enter') handleChange('status', 'aktif')
                    }}
                  >
                    <div className="status-card__radio">
                      {formData.status === 'aktif' && (
                        <div className="status-card__radio-inner" />
                      )}
                    </div>
                    <div className="status-card__content">
                      <div className="status-card__title-row">
                        <span className="status-dot status-dot--green">●</span>
                        <span>Aktif Dijual</span>
                      </div>
                      <span className="status-card__desc">
                        Muncul di etalase kasir & pembeli
                      </span>
                    </div>
                  </div>

                  <div
                    className={`status-card ${
                      formData.status === 'non-aktif' ? 'status-card--active' : ''
                    }`}
                    onClick={() => handleChange('status', 'non-aktif')}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === ' ' || e.key === 'Enter') handleChange('status', 'non-aktif')
                    }}
                  >
                    <div className="status-card__radio">
                      {formData.status === 'non-aktif' && (
                        <div className="status-card__radio-inner" />
                      )}
                    </div>
                    <div className="status-card__content">
                      <div className="status-card__title-row">
                        <span className="status-dot status-dot--gray">●</span>
                        <span>Non-Aktif</span>
                      </div>
                      <span className="status-card__desc">
                        Simpan dahulu, tidak tampil publik
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Foto Barang */}
              <div className="form-group">
                <label className="form-group__label">
                  Foto Barang <span className="form-group__required">*</span>
                </label>
                <div
                  className="upload-dropzone"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') fileInputRef.current?.click()
                  }}
                >
                  <div className="upload-dropzone__preview-box">
                    {fotoPreview ? (
                      <img
                        src={fotoPreview}
                        alt="Preview foto barang"
                        className="upload-dropzone__thumbnail"
                      />
                    ) : (
                      <PhotoPlaceholderIcon />
                    )}
                  </div>
                  <div className="upload-dropzone__info">
                    <span className="upload-dropzone__title">
                      {fotoFile ? fotoFile.name : 'Belum ada foto dipilih'}
                    </span>
                    <span className="upload-dropzone__subtitle">
                      {fotoFile
                        ? `${(fotoFile.size / 1024).toFixed(1)} KB`
                        : 'Format JPG atau PNG, maksimal 2 MB'}
                    </span>
                    <button
                      type="button"
                      className="upload-dropzone__btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        fileInputRef.current?.click()
                      }}
                    >
                      <CloudUploadIcon />
                      <span>{fotoFile ? 'Ganti Foto' : 'Pilih Foto'}</span>
                    </button>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png, image/jpeg, image/jpg"
                    style={{ display: 'none' }}
                    onChange={handleFileChange}
                  />
                </div>
              </div>

              {/* Tombol Aksi */}
              <div className="tambah-barang-card__actions">
                <button
                  type="button"
                  className="btn-batal"
                  onClick={handleBatal}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn-simpan"
                  disabled={isSubmitting}
                >
                  <SaveIcon />
                  <span>{isSubmitting ? 'Menyimpan...' : 'Simpan Barang'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}
