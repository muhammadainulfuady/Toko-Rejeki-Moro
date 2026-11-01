import '../styles/auth.css'

// Kerangka dua kolom yang dipakai Login dan Register.
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth">
      <section className="auth__brand">
        <img className="auth__logo" src="/logo.png" alt="Toko Rejeki Moro" />
        <p className="auth__welcome">
          Selamat Datang di Toko Rejeki Moro!
          <br />
          Belanja Sembako &amp; Kebutuhan Harian Jadi Lebih Praktis.
        </p>
      </section>

      <main className="auth__main">
        <div className="auth__card">
          <h1 className="auth__title">{title}</h1>
          <p className="auth__subtitle">{subtitle}</p>
          {children}
        </div>
      </main>
    </div>
  )
}
