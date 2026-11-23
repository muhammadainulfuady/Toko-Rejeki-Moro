import '../styles/layout.css'


const JAM_BUKA = 'Setiap hari, 07.00 - 22.00 WIB' // contoh, ganti
const ALAMAT_TOKO = 'Telang Timur, Telang, Kec. Kamal, Kabupaten Bangkalan, Jawa Timur 69162' // contoh, ganti

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div>
            <h3 className="footer__brand">Toko Rejeki Moro</h3>
            <p>Sembako &amp; kebutuhan harian</p>
          </div>
          <div>
            <h4>Jam buka</h4>
            <p>{JAM_BUKA}</p>
          </div>
          <div>
            <h4>Alamat Toko</h4>
            <p>{ALAMAT_TOKO}</p>
          </div>
        </div>
        <p className="footer__copy">&copy; 2026 Toko Rejeki Moro</p>
      </div>
    </footer>
  )
}