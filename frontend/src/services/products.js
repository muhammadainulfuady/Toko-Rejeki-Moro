import { api } from './api.js'

// Fallback kategori jika backend belum terhubung
export const CATEGORIES = [
  'Semua',
  'Sembako & Dapur',
  'Makanan Siap Saji',
  'Minuman & Kopi',
  'Snack & Cemilan',
  'Alat Kebersihan',
]

/**
 * Mengambil daftar barang aktif dari API Backend (/barang/daftar)
 * Mencocokkan nama field dengan struktur komponen Beranda:
 * id, nama, kategori, harga, stok, image
 */
export async function getProducts() {
  try {
    const data = await api('/barang/daftar')
    return (data || []).map((item) => ({
      id: item.id_barang,
      nama: item.nama_barang,
      kategori: item.nama_kategori,
      harga: item.harga,
      stok: item.stok,
      berat: item.berat_gram,
      image: item.foto_barang ? `/uploads/barang/${item.foto_barang}` : null,
    }))
  } catch (error) {
    console.error('Gagal mengambil daftar barang dari backend:', error)
    return []
  }
}

/**
 * Mengambil daftar kategori dari API Backend (/kategori/daftar)
 */
export async function getCategories() {
  try {
    const data = await api('/kategori/daftar')
    if (Array.isArray(data) && data.length > 0) {
      return ['Semua', ...data.map((k) => k.nama_kategori)]
    }
    return CATEGORIES
  } catch (error) {
    console.error('Gagal mengambil daftar kategori dari backend:', error)
    return CATEGORIES
  }
}
