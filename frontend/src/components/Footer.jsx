const JAM_BUKA = 'Setiap hari, 07.00 - 22.00 WIB'
const ALAMAT_TOKO = 'Telang Timur, Telang, Kec. Kamal, Kabupaten Bangkalan, Jawa Timur 69162'

export default function Footer() {
  return (
    <footer className="mt-16 bg-peach text-ink pt-12 pb-6">
      <div className="w-full max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr_1.2fr] gap-8">
          <div>
            <h3 className="text-[1.15rem] font-bold mb-1.5">Toko Rejeki Moro</h3>
            <p className="text-[0.95rem] mb-1 text-ink/90">Sembako &amp; kebutuhan harian</p>
          </div>
          <div>
            <h4 className="text-[0.95rem] font-bold mb-1.5">Jam buka</h4>
            <p className="text-[0.95rem] mb-1 text-ink/90">{JAM_BUKA}</p>
          </div>
          <div>
            <h4 className="text-[0.95rem] font-bold mb-1.5">Alamat Toko</h4>
            <p className="text-[0.95rem] mb-1 text-ink/90">{ALAMAT_TOKO}</p>
          </div>
        </div>
        <p className="mt-10 text-[0.85rem] text-ink/80">&copy; 2026 Toko Rejeki Moro</p>
      </div>
    </footer>
  )
}