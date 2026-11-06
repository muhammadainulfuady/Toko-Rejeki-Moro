const ORDER_STORAGE_KEY = 'toko-rejeki-moro-last-order'

export function createMockOrderId() {
  return Date.now().toString().slice(-7)
}

export function saveMockOrder(order) {
  localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(order))
}

export function getMockOrder() {
  try {
    const stored = localStorage.getItem(ORDER_STORAGE_KEY)
    if (!stored) return null

    const order = JSON.parse(stored)
    if (!order || typeof order !== 'object' || !Array.isArray(order.items)) return null
    return order
  } catch (error) {
    console.error('Gagal membaca pesanan simulasi dari penyimpanan browser:', error)
    return null
  }
}
