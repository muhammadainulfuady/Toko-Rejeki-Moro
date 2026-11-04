import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { api } from '../services/api.js'
import {
  PhotoPlaceholderIcon,
  CloudUploadIcon,
  SaveIcon,
  ChevronDownIcon,
} from '../components/icons.jsx'
import '../styles/layout.css'
import '../styles/tambahBarang.css'

export default function TambahBarang() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const [kategoriOptions, setKategoriOptions] = useState([])
  const [isLoadingKategori, setIsLoadingKategori] = useState(true)
  const [kategoriLoadError, setKategoriLoadError] = useState('')

  // Form states
  const [formData, setFormData] = useState({
    nama: '',
    kategori: '',
    harga: '0',
    stok: '0',
    berat: '',
    deskripsi: '',
  })

  const [fotoFile, setFotoFile] = useState(null)
  const [fotoPreview, setFotoPreview] = useState(null)
  const [feedback, setFeedback] = useState(null) // { type: 'success' | 'error', message: '' }
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    let isActive = true

    async function loadKategori() {
      try {
        const barang = await api('/barang')
        if (!Array.isArray(barang)) {
          throw new Error('Format daftar barang dari server tidak valid.')
        }

        const kategoriById = new Map()
        barang.forEach((item) => {
          if (
            item &&
            Number.isInteger(item.id_kategori) &&
            item.id_kategori > 0 &&
            typeof item.nama_kategori === 'string' &&
            item.nama_kategori.trim()
          ) {
            kategoriById.set(item.id_kategori, item.nama_kategori.trim())
          }
        })

        if (isActive) {
          setKategoriOptions(
            [...kategoriById].map(([id, nama]) => ({ id, nama })),
          )
        }
      } catch (error) {
        if (isActive) {
          setKategoriLoadError(
            error instanceof Error
              ? error.message
              : 'Kategori tidak dapat dimuat dari server.',
          )
        }
      } finally {
        if (isActive) setIsLoadingKategori(false)
      }
    }

    loadKategori()
    return () => {
      isActive = false
    }
  }, [])

  function handleChange(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (feedback) setFeedback(null)
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return

    const extension = file.name.split('.').pop()?.toLowerCase()
    if (!['jpg', 'jpeg', 'png', 'webp'].includes(extension)) {
      setFeedback({
        type: 'error',
        message: 'Format foto tidak valid. Gunakan JPG, JPEG, PNG, atau WEBP.',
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

    if (fotoPreview) URL.revokeObjectURL(fotoPreview)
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

  async function handleSubmit(e) {
    e.preventDefault()

    if (!formData.nama.trim()) {
      setFeedback({ type: 'error', message: 'Nama barang wajib diisi.' })
      return
    }
    if (!kategoriOptions.some(({ id }) => String(id) === formData.kategori)) {
      setFeedback({ type: 'error', message: 'Pilih kategori barang yang tersedia.' })
      return
    }
    if (formData.harga === '' || !Number.isInteger(Number(formData.harga)) || Number(formData.harga) < 0) {
      setFeedback({ type: 'error', message: 'Harga harus berupa bilangan bulat nol atau lebih.' })
      return
    }
    if (formData.stok === '' || !Number.isInteger(Number(formData.stok)) || Number(formData.stok) < 0) {
      setFeedback({ type: 'error', message: 'Stok awal harus berupa bilangan bulat nol atau lebih.' })
      return
    }
    if (formData.berat !== '' && (!Number.isInteger(Number(formData.berat)) || Number(formData.berat) < 0)) {
      setFeedback({ type: 'error', message: 'Berat harus berupa bilangan bulat nol atau lebih.' })
      return
    }
    if (!fotoFile) {
      setFeedback({ type: 'error', message: 'Foto barang wajib diunggah.' })
      return
    }

    setIsSubmitting(true)
    const payload = new FormData()
    payload.append('nama_barang', formData.nama.trim())
    payload.append('id_kategori', String(Number(formData.kategori)))
    payload.append('harga', formData.harga)
    payload.append('stok', formData.stok)
    payload.append('deskripsi', formData.deskripsi.trim())
    if (formData.berat !== '') payload.append('berat_gram', formData.berat)
    payload.append('foto_barang', fotoFile)

    try {
      const baseUrl = import.meta.env.VITE_API_URL ?? '/app/v1'
      const response = await fetch(`${baseUrl}/barang/create`, {
        method: 'POST',
        credentials: 'include',
        body: payload,
      })

      let result
      try {
        result = await response.json()
      } catch {
        throw new Error(`Respons server tidak valid (HTTP ${response.status}).`)
      }

      if (!response.ok || result.status !== 'OK') {
        throw new Error(result.message || `Gagal menambahkan barang (HTTP ${response.status}).`)
      }

      setFeedback({
        type: 'success',
        message: result.message || `Barang "${formData.nama}" berhasil ditambahkan.`,
      })
      setFormData({
        nama: '',
        kategori: '',
        harga: '0',
        stok: '0',
        berat: '',
        deskripsi: '',
      })
      setFotoFile(null)
      if (fotoPreview) {
        URL.revokeObjectURL(fotoPreview)
        setFotoPreview(null)
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error
          ? error.message
          : 'Tidak dapat menambahkan barang karena terjadi kesalahan.',
      })
    } finally {
      setIsSubmitting(false)
    }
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
                  <div className="form-group__label-row">
                    <label htmlFor="kategoriBarang" className="form-group__label">
                      Kategori Barang <span className="form-group__required">*</span>
                    </label>
                    <span className="form-group__hint">
                      {kategoriLoadError ||
                        (isLoadingKategori
                          ? 'Memuat kategori...'
                          : kategoriOptions.length === 0
                            ? 'Kategori belum tersedia pada daftar barang aktif.'
                            : 'Pilih kategori barang')}
                    </span>
                  </div>
                  <div className="select-wrapper">
                    <select
                      id="kategoriBarang"
                      className="form-select"
                      value={formData.kategori}
                      disabled={isLoadingKategori || kategoriOptions.length === 0}
                      onChange={(e) => handleChange('kategori', e.target.value)}
                    >
                      <option value="">
                        {isLoadingKategori ? 'Memuat kategori...' : 'Pilih kategori barang'}
                      </option>
                      {kategoriOptions.map(({ id, nama }) => (
                        <option key={id} value={id}>
                          {nama}
                        </option>
                      ))}
                    </select>
                    <span className="select-wrapper__icon">
                      <ChevronDownIcon />
                    </span>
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
                      step="1"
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
                      step="1"
                      className="form-input-group__input"
                      value={formData.stok}
                      onChange={(e) => handleChange('stok', e.target.value)}
                    />
                    <span className="form-input-group__suffix">pcs</span>
                  </div>
                </div>

                <div className="form-group">
                  <div className="form-group__label-row">
                    <label htmlFor="beratBarang" className="form-group__label">
                      Berat (Gram)
                    </label>
                    <span className="form-group__hint">Opsional, default 100 gram</span>
                  </div>
                  <div className="form-input-group">
                    <input
                      id="beratBarang"
                      type="number"
                      min="0"
                      step="1"
                      className="form-input-group__input"
                      placeholder="100"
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
                        : 'Format JPG, JPEG, PNG, atau WEBP, maksimal 2 MB'}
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
                    accept=".jpg,.jpeg,.png,.webp"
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
