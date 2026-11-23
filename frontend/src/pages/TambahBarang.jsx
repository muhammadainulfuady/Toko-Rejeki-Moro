import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import { api } from '../services/api.js'
import {
  PhotoPlaceholderIcon,
  CloudUploadIcon,
  SaveIcon,
  ChevronDownIcon,
} from '../components/icons.jsx'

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
        const kategori = await api('/kategori')
        if (!Array.isArray(kategori)) {
          throw new Error('Format daftar kategori dari server tidak valid.')
        }

        const kategoriById = new Map()
        kategori.forEach((item) => {
          const id = Number(item?.id_kategori)
          const nama = typeof item?.nama_kategori === 'string'
            ? item.nama_kategori.trim()
            : ''

          if (Number.isInteger(id) && id > 0 && nama) {
            kategoriById.set(id, nama)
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
    <div className="min-h-screen flex flex-col bg-cream/30">
      <Navbar showSearch={false} />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#3b1a0f] tracking-tight">Tambah Barang</h1>
          <p className="text-sm sm:text-base text-gray-500 mt-1">
            Isi informasi lengkap produk yang akan dijual di toko sesuai katalog inventaris.
          </p>
        </div>

        <div className="bg-white border border-[#f0dccf] rounded-3xl p-6 sm:p-10 shadow-xs">
          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            {feedback && (
              <div
                className={`p-4 rounded-xl text-sm font-medium flex items-center justify-between gap-3 ${
                  feedback.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}
              >
                <span>{feedback.message}</span>
                <button
                  type="button"
                  onClick={() => setFeedback(null)}
                  className="font-bold text-base cursor-pointer"
                  aria-label="Tutup notifikasi"
                >
                  ×
                </button>
              </div>
            )}

            {/* Nama Barang */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="namaBarang" className="text-sm font-bold text-[#3b1a0f]">
                  Nama Barang <span className="text-red">*</span>
                </label>
                <span className="text-xs text-gray-400">Maks. 150 karakter</span>
              </div>
              <input
                id="namaBarang"
                type="text"
                maxLength={150}
                className="w-full px-4 py-2.5 bg-white border border-[#f0dccf] rounded-xl text-sm text-[#3b1a0f] placeholder-gray-400 focus:outline-none focus:border-warung-brown transition shadow-xs"
                placeholder="Contoh: Beras Pulen Rojo Lele 5 Kg"
                value={formData.nama}
                onChange={(e) => handleChange('nama', e.target.value)}
              />
            </div>

            {/* Kategori & Harga Jual */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label htmlFor="kategoriBarang" className="text-sm font-bold text-[#3b1a0f]">
                    Kategori Barang <span className="text-red">*</span>
                  </label>
                  <span className="text-xs text-gray-400 truncate max-w-[150px]">
                    {kategoriLoadError ||
                      (isLoadingKategori
                        ? 'Memuat...'
                        : kategoriOptions.length === 0
                        ? 'Belum tersedia'
                        : '')}
                  </span>
                </div>
                <div className="relative">
                  <select
                    id="kategoriBarang"
                    className="w-full appearance-none px-4 py-2.5 bg-white border border-[#f0dccf] rounded-xl text-sm text-[#3b1a0f] focus:outline-none focus:border-warung-brown transition cursor-pointer pr-10 shadow-xs"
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
                  <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-500">
                    <ChevronDownIcon />
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="hargaJual" className="block text-sm font-bold text-[#3b1a0f] mb-1.5">
                  Harga Jual <span className="text-red">*</span>
                </label>
                <div className="flex rounded-xl border border-[#f0dccf] overflow-hidden focus-within:border-warung-brown transition shadow-xs">
                  <span className="inline-flex items-center px-3.5 bg-[#faf3ed] text-xs font-bold text-warung-brown border-r border-[#f0dccf]">
                    Rp
                  </span>
                  <input
                    id="hargaJual"
                    type="number"
                    min="0"
                    step="1"
                    className="w-full px-3.5 py-2.5 bg-white text-sm text-[#3b1a0f] focus:outline-none"
                    value={formData.harga}
                    onChange={(e) => handleChange('harga', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Stok Awal & Berat (Gram) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="stokAwal" className="block text-sm font-bold text-[#3b1a0f] mb-1.5">
                  Stok Awal <span className="text-red">*</span>
                </label>
                <div className="flex rounded-xl border border-[#f0dccf] overflow-hidden focus-within:border-warung-brown transition shadow-xs">
                  <input
                    id="stokAwal"
                    type="number"
                    min="0"
                    step="1"
                    className="w-full px-3.5 py-2.5 bg-white text-sm text-[#3b1a0f] focus:outline-none"
                    value={formData.stok}
                    onChange={(e) => handleChange('stok', e.target.value)}
                  />
                  <span className="inline-flex items-center px-3.5 bg-[#faf3ed] text-xs font-bold text-warung-brown border-l border-[#f0dccf]">
                    pcs
                  </span>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label htmlFor="beratBarang" className="text-sm font-bold text-[#3b1a0f]">
                    Berat (Gram)
                  </label>
                  <span className="text-xs text-gray-400">Default 100 gram</span>
                </div>
                <div className="flex rounded-xl border border-[#f0dccf] overflow-hidden focus-within:border-warung-brown transition shadow-xs">
                  <input
                    id="beratBarang"
                    type="number"
                    min="0"
                    step="1"
                    className="w-full px-3.5 py-2.5 bg-white text-sm text-[#3b1a0f] focus:outline-none"
                    placeholder="100"
                    value={formData.berat}
                    onChange={(e) => handleChange('berat', e.target.value)}
                  />
                  <span className="inline-flex items-center px-3.5 bg-[#faf3ed] text-xs font-bold text-warung-brown border-l border-[#f0dccf]">
                    gram
                  </span>
                </div>
              </div>
            </div>

            {/* Deskripsi Barang */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="deskripsiBarang" className="text-sm font-bold text-[#3b1a0f]">
                  Deskripsi Barang
                </label>
                <span className="text-xs text-gray-400">Opsional</span>
              </div>
              <textarea
                id="deskripsiBarang"
                rows={4}
                className="w-full px-4 py-2.5 bg-white border border-[#f0dccf] rounded-xl text-sm text-[#3b1a0f] placeholder-gray-400 focus:outline-none focus:border-warung-brown transition shadow-xs"
                placeholder="Tuliskan keterangan detail barang, varian, masa kedaluwarsa, atau anjuran penyimpanan..."
                value={formData.deskripsi}
                onChange={(e) => handleChange('deskripsi', e.target.value)}
              />
            </div>

            {/* Foto Barang */}
            <div>
              <label className="block text-sm font-bold text-[#3b1a0f] mb-1.5">
                Foto Barang <span className="text-red">*</span>
              </label>
              <div
                className="flex flex-col sm:flex-row items-center gap-5 p-5 border-2 border-dashed border-[#f0dccf] hover:border-warung-brown rounded-2xl bg-[#fdfbf9] cursor-pointer transition"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') fileInputRef.current?.click()
                }}
              >
                <div className="w-24 h-24 rounded-xl border border-[#f0dccf] bg-white flex items-center justify-center overflow-hidden shrink-0">
                  {fotoPreview ? (
                    <img
                      src={fotoPreview}
                      alt="Preview foto barang"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-warung-brown/50">
                      <PhotoPlaceholderIcon />
                    </div>
                  )}
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <span className="block font-semibold text-[#3b1a0f] text-sm">
                    {fotoFile ? fotoFile.name : 'Belum ada foto dipilih'}
                  </span>
                  <span className="block text-xs text-gray-400 mt-0.5">
                    {fotoFile
                      ? `${(fotoFile.size / 1024).toFixed(1)} KB`
                      : 'Format JPG, JPEG, PNG, atau WEBP, maksimal 2 MB'}
                  </span>
                  <button
                    type="button"
                    className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#f0dccf] bg-white hover:bg-cream text-xs font-semibold text-warung-brown transition shadow-xs cursor-pointer"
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
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#f0dccf]">
              <button
                type="button"
                className="py-2.5 px-5 rounded-xl border border-[#e5d5c8] text-warung-brown font-semibold text-sm hover:bg-cream transition cursor-pointer"
                onClick={handleBatal}
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 py-2.5 px-6 rounded-xl bg-red hover:bg-primary text-white font-semibold text-sm transition shadow-xs disabled:opacity-50 cursor-pointer"
                disabled={isSubmitting}
              >
                <SaveIcon />
                <span>{isSubmitting ? 'Menyimpan...' : 'Simpan Barang'}</span>
              </button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  )
}
