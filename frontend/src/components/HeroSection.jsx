import { BasketIcon, TruckIcon, QrIcon } from './icons.jsx'
import { Link } from "react-router-dom";
import '../styles/beranda.css'

const FEATURES = [
  { icon: BasketIcon, title: 'Barang lengkap', desc: 'Sembako, makanan, snack, dan minuman' },
  { icon: TruckIcon, title: 'Pesan dari rumah', desc: 'Ongkos kirim dihitung saat checkout' },
  { icon: QrIcon, title: 'Bayar sesukamu', desc: 'QRIS atau bayar di tempat' },
]

export default function HeroSection() {
  return (
    <section className="hero">
      <div>
        <h1 className="hero__title">Belanja Sembako &amp; Kebutuhan Harian Jadi Lebih Praktis</h1>
        <p className="hero__text">Pilih barang, masukkan ke keranjang, lalu pesan dari rumah.</p>
        <Link className="cta" to="/daftar-barang">Lihat Daftar Barang</Link>
      </div>

      <ul className="hero__features">
        {FEATURES.map(({ icon: Icon, title, desc }) => (
          <li key={title} className="feature">
            <span className="feature__icon"><Icon /></span>
            <div>
              <strong>{title}</strong>
              <p>{desc}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
