import '../styles/layout.css'

// Teks dalam [KURUNG SIKU] masih placeholder dari desain.
// Ganti dengan data warung yang asli.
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
            <p>[JAM BUKA]</p>
          </div>
          <div>
            <h4>Kontak</h4>
            <p>[ALAMAT TOKO]</p>
            <p>WhatsApp: [NOMOR WA WARUNG]</p>
          </div>
        </div>
        <p className="footer__copy">&copy; 2026 Toko Rejeki Moro</p>
      </div>
    </footer>
  )
}
