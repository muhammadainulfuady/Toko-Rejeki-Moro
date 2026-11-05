import { api } from './api.js'

function getImageUrl(path) {
  if (!path) return null
  if (path.startsWith('/')) return path
  if (path.startsWith('uploads/')) return `/${path}`
  return `/uploads/barang/${path}`
}

export async function getCart() {
  const data = await api('/keranjang/daftar')
  if (!Array.isArray(data?.items)) {
    throw new Error('Format respons keranjang dari server tidak valid.')
  }

  return Object.fromEntries(
    data.items.map((item) => [
      String(item.id_barang),
      {
        product: {
          id: item.id_barang,
          nama: item.nama_barang,
          kategori: '',
          harga: Number(item.harga),
          stok: Number(item.stok),
          image: getImageUrl(item.foto_barang),
        },
        quantity: Number(item.jumlah),
        available: Boolean(item.tersedia),
      },
    ]),
  )
}

export function addCartItem(idBarang, jumlah = 1) {
  return api('/keranjang/tambah', {
    method: 'POST',
    body: { id_barang: idBarang, jumlah },
  })
}

export function updateCartItem(idBarang, jumlah) {
  return api('/keranjang/ubah', {
    method: 'PUT',
    body: { id_barang: idBarang, jumlah },
  })
}

export function removeCartItem(idBarang) {
  return api('/keranjang/hapus', {
    method: 'DELETE',
    body: { id_barang: idBarang },
  })
}

export function getCartCount(cart) {
  return Object.values(cart).reduce((sum, item) => sum + (Number(item?.quantity) || 0), 0)
}
