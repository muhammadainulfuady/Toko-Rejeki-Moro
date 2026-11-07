import { api } from './api.js'

export async function getCart() {
  const data = await api('/keranjang/daftar')
  if (!data || !Array.isArray(data.items)) {
    throw new Error('Format data keranjang dari server tidak valid.')
  }

  return {
    items: data.items.map((item) => ({
      id: item.id_barang,
      nama: item.nama_barang,
      harga: Number(item.harga),
      quantity: Number(item.jumlah),
      stok: Number(item.stok),
      image: item.foto_barang ? `/uploads/barang/${item.foto_barang}` : null,
      tersedia: Boolean(item.tersedia),
      subtotal: Number(item.subtotal),
    })),
    totalSubtotal: Number(data.total_subtotal),
  }
}

export function addCartItem(productId, quantity = 1) {
  return api('/keranjang/tambah', {
    method: 'POST',
    body: { id_barang: productId, jumlah: quantity },
  })
}

export function updateCartItem(productId, quantity) {
  return api('/keranjang/ubah', {
    method: 'PUT',
    body: { id_barang: productId, jumlah: quantity },
  })
}

export function removeCartItem(productId) {
  return api('/keranjang/hapus', {
    method: 'DELETE',
    body: { id_barang: productId },
  })
}

export async function clearCart(items) {
  for (const item of items) {
    await removeCartItem(item.id)
  }
}

export function getCartCount(cart) {
  return (cart?.items ?? []).reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
}

// === FUNGSI BARU UNTUK CHECKOUT ===
export function createOrderApi({ alamat_pengiriman, catatan_pesanan, metode_pembayaran }) {
  // Gunakan api() bawaan proyekmu, BUKAN fetchWithAuth()
  return api('/pesanan/create', { 
    method: 'POST',
    body: {
      alamat_pengiriman,
      catatan_pesanan,
      metode_pembayaran,
    },
  })
}
