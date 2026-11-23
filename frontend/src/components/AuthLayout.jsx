// Kerangka dua kolom yang dipakai Login dan Register.
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 min-h-screen">
      <section className="bg-peach flex flex-col items-center justify-center gap-6 md:gap-10 p-8 md:p-12 text-center">
        <img className="w-[min(220px,60%)] md:w-[min(420px,80%)] h-auto" src="/logo.png" alt="Toko Rejeki Moro" />
        <p className="m-0 max-w-[420px] text-base md:text-xl font-bold leading-relaxed text-ink">
          Selamat Datang di Toko Rejeki Moro!
          <br />
          Belanja Sembako &amp; Kebutuhan Harian Jadi Lebih Praktis.
        </p>
      </section>

      <main className="flex items-center justify-center p-6 md:p-8 bg-[#f9f9f9]">
        <div className="w-full max-w-[420px] bg-peach rounded-2xl p-6 sm:p-8 md:p-12 shadow-sm">
          <h1 className="m-0 mb-2 text-center text-2xl sm:text-3xl font-bold text-ink">{title}</h1>
          <p className="m-0 mb-7 text-center text-sm sm:text-[0.95rem] text-black">{subtitle}</p>
          {children}
        </div>
      </main>
    </div>
  )
}
