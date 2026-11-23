import { api } from './api.js'
import { fotoUrl } from './foto.js'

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
      image: fotoUrl(item.foto_barang),
    }))
  } catch (error) {
    console.error('Gagal mengambil daftar barang dari backend:', error)
    return []
  }
}

let categoriesCache = null

/**
 * Mengambil daftar kategori dari API Backend (/kategori/daftar)
 */
export async function getCategories() {
  if (categoriesCache) return categoriesCache
  try {
    const data = await api('/kategori/daftar')
    if (Array.isArray(data) && data.length > 0) {
      categoriesCache = ['Semua', ...data.map((k) => k.nama_kategori)]
      return categoriesCache
    }
    return CATEGORIES
  } catch (error) {
    console.error('Gagal mengambil daftar kategori dari backend:', error)
    return CATEGORIES
  }
}

/**
 * Mengambil daftar barang paling jarang dibeli dari API Backend (/barang/jarang-dibeli)
 */
export async function getBarangJarangDibeli(limit = 5) {
  try {
    const data = await api(`/barang/jarang-dibeli?limit=${limit}`)
    return Array.isArray(data) ? data : []
  } catch (error) {
    console.error('Gagal mengambil daftar barang jarang dibeli:', error)
    return []
  }
}