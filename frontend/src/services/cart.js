const CART_STORAGE_KEY = 'toko-rejeki-moro-cart'

export function readCart() {
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY)
    if (!stored) return {}

    const storedCart = JSON.parse(stored)
    if (!storedCart || typeof storedCart !== 'object' || Array.isArray(storedCart)) return {}

    return Object.fromEntries(
      Object.entries(storedCart).filter(
        ([, item]) =>
          item &&
          typeof item === 'object' &&
          item.product &&
          typeof item.product === 'object' &&
          Number.isFinite(Number(item.quantity)) &&
          Number(item.quantity) > 0,
      ),
    )
  } catch (error) {
    console.error('Gagal membaca keranjang dari penyimpanan browser:', error)
    return {}
  }
}

export function writeCart(cart) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
  } catch (error) {
    console.error('Gagal menyimpan keranjang ke penyimpanan browser:', error)
  }
}

export function getCartCount(cart) {
  return Object.values(cart).reduce((sum, item) => sum + (Number(item?.quantity) || 0), 0)
}
