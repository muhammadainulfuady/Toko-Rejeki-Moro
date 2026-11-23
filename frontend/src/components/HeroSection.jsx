import { BasketIcon, TruckIcon, QrIcon } from './icons.jsx'
import { Link } from "react-router-dom";

const FEATURES = [
  { icon: BasketIcon, title: 'Barang lengkap', desc: 'Sembako, makanan, snack, dan minuman' },
  { icon: TruckIcon, title: 'Pesan dari rumah', desc: 'Ongkos kirim dihitung saat checkout' },
  { icon: QrIcon, title: 'Bayar sesukamu', desc: 'QRIS atau bayar di tempat' },
]

export default function HeroSection() {
  return (
    <section className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr] gap-6 sm:gap-8 items-center mt-7 p-6 sm:p-10 rounded-3xl bg-peach">
      <div>
        <h1 className="m-0 mb-4 max-w-[560px] text-2xl sm:text-3xl md:text-4xl font-extrabold leading-tight text-ink">
          Belanja Sembako &amp; Kebutuhan Harian Jadi Lebih Praktis
        </h1>
        <p className="m-0 mb-5 text-sm sm:text-base text-black/90">
          Pilih barang, masukkan ke keranjang, lalu pesan dari rumah.
        </p>
        <Link
          className="inline-flex items-center justify-center h-12 px-6 rounded-lg bg-red text-white font-bold text-sm sm:text-base hover:bg-red-dark transition-colors shadow-sm cursor-pointer"
          to="/daftar-barang"
        >
          Lihat Daftar Barang
        </Link>
      </div>

      <ul className="flex flex-col gap-4 m-0 p-5 list-none rounded-2xl bg-white shadow-sm">
        {FEATURES.map(({ icon: Icon, title, desc }) => (
          <li key={title} className="flex items-center gap-3.5">
            <span className="shrink-0 w-11 h-11 grid place-items-center rounded-xl bg-[#fbeee6] text-red">
              <Icon />
            </span>
            <div>
              <strong className="text-ink text-sm sm:text-base font-bold">{title}</strong>
              <p className="m-0 mt-0.5 text-xs sm:text-sm text-muted">{desc}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
