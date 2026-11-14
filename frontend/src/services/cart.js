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
      beratGram: Number(item.berat_gram) || 100,
      stok: Number(item.stok),
      image: item.foto_barang ? `/uploads/barang/${item.foto_barang}` : null,
      tersedia: Boolean(item.tersedia),
      subtotal: Number(item.subtotal),
    })),
    totalSubtotal: Number(data.total_subtotal),
    totalBeratGram: Number(data.total_berat_gram) || 0,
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


// 1. Mencari kecamatan/kota tujuan (autocomplete minimal 3 huruf)
export function searchDestinationApi(keyword) {
  return api(`/ongkir/destinasi?search=${encodeURIComponent(keyword.trim())}`)
}

// 2. Menghitung daftar kurir & tarif ongkir berdasarkan ID tujuan dan berat (gram)
export function calculateShippingApi({ id_tujuan, berat_gram }) {
  return api('/ongkir/hitung', {
    method: 'POST',
    body: {
      id_tujuan: Number(id_tujuan),
      berat_gram: Number(berat_gram),
    },
  })
}

// 3. Mengirim data pesanan lengkap ke database MySQL
export function createOrderApi({
  alamat_pengiriman,
  lokasi_tujuan_id,
  lokasi_tujuan_nama,
  kurir,
  ongkos_kirim,
  metode_pembayaran,
  catatan_pesanan,
}) {
  return api('/pesanan/create', {
    method: 'POST',
    body: {
      alamat_pengiriman,
      lokasi_tujuan_id: Number(lokasi_tujuan_id),
      lokasi_tujuan_nama,
      kurir,
      ongkos_kirim: Number(ongkos_kirim),
      metode_pembayaran,
      catatan_pesanan,
    },
  })
}



// === PPL-13: ENDPOINT PEMBAYARAN (COD & MIDTRANS QRIS) ===
export function checkoutPaymentApi({ id_pesanan, total_tagihan, metode_pembayaran }) {
  return api('/pembayaran/checkout', {
    method: 'POST',
    body: {
      id_pesanan: Number(id_pesanan),
      total_tagihan: Number(total_tagihan),
      metode_pembayaran, // 'COD' atau 'QRIS'
    },
  })
}

export function getPaymentStatusApi(idPesanan, orderId = '') {
  const query = new URLSearchParams({ id_pesanan: String(idPesanan) })
  if (orderId) query.append('order_id', String(orderId))
  return api(`/pembayaran/status?${query.toString()}`)
}