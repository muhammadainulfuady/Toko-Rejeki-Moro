// DATA DUMMY SEMENTARA, mengikuti isi desain Beranda.
// Nanti ganti isi getProducts() dengan fetch ke API backend (daftar barang).
// Nama field di sini (nama, kategori, harga, stok, image) harus dicocokkan
// dengan kontrak API di Swagger milik backend.

export const CATEGORIES = ['Semua', 'Sembako', 'Makanan Berat', 'Snack', 'Minuman']

const PRODUCTS = [
  { id: 1, nama: 'Beras Pulen 5 Kg', kategori: 'Sembako', harga: 72000, stok: 8, image: '/products/beras-pulen.jpg' },
  { id: 2, nama: 'Telur Ayam 1 Kg', kategori: 'Sembako', harga: 28000, stok: 25, image: '/products/telur-ayam.jpg' },
  { id: 3, nama: 'Minyak Goreng 2 L', kategori: 'Sembako', harga: 34000, stok: 19, image: '/products/minyak-goreng.jpg' },
  { id: 4, nama: 'Gula Pasir 1 Kg', kategori: 'Sembako', harga: 17000, stok: 30, image: '/products/gula-pasir.jpg' },
  { id: 5, nama: 'Ayam Geprek + Nasi', kategori: 'Makanan Berat', harga: 13500, stok: 14, image: '/products/ayam-geprek.jpg' },
  { id: 6, nama: 'Nasi Goreng Spesial', kategori: 'Makanan Berat', harga: 15000, stok: 10, image: '/products/nasi-goreng.jpg' },
  { id: 7, nama: 'Soto Ayam + Nasi', kategori: 'Makanan Berat', harga: 14000, stok: 12, image: '/products/soto-ayam.jpg' },
  { id: 8, nama: 'Mie Ayam Bakso', kategori: 'Makanan Berat', harga: 13000, stok: 0, image: '/products/mie-ayam-bakso.jpg' },
  { id: 9, nama: 'Keripik Singkong', kategori: 'Snack', harga: 8000, stok: 20, image: '/products/keripik-singkong.jpg' },
  { id: 10, nama: 'Biskuit Cokelat', kategori: 'Snack', harga: 6500, stok: 35, image: '/products/biskuit-cokelat.jpg' },
  { id: 11, nama: 'Wafer Krim', kategori: 'Snack', harga: 5000, stok: 0, image: '/products/wafer-krim.jpg' },
  { id: 12, nama: 'Kacang Atom', kategori: 'Snack', harga: 7000, stok: 18, image: '/products/kacang-atom.jpg' },
  { id: 13, nama: 'Indomie Goreng (Dus)', kategori: 'Snack', harga: 118000, stok: 0, image: '/products/indomie-goreng.jpg' },
  { id: 14, nama: 'Es Teh Jumbo', kategori: 'Minuman', harga: 4000, stok: 40, image: '/products/es-teh-jumbo.jpg' },
  { id: 15, nama: 'Kopi Susu Dingin', kategori: 'Minuman', harga: 9000, stok: 22, image: '/products/kopi-susu.jpg' },
  { id: 16, nama: 'Air Mineral 600 ml', kategori: 'Minuman', harga: 3500, stok: 60, image: '/products/air-mineral.jpg' },
  { id: 17, nama: 'Teh Hangat', kategori: 'Minuman', harga: 3000, stok: 0, image: '/products/teh-hangat.jpg' },
]

export async function getProducts() {
  await new Promise((resolve) => setTimeout(resolve, 300))
  return PRODUCTS
}
