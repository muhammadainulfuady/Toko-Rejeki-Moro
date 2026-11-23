import { useState, useEffect } from "react";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import PopularProducts from "../components/PopularProducts.jsx";
import { LockIcon } from "../components/icons.jsx";
import { useWarungStatus } from "../services/warung.js";
import { getBarangJarangDibeli } from "../services/products.js";
import { fotoUrl } from "../services/foto.js";

const BoxIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#8a5a3b"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </svg>
);

function JdProductThumb({ foto, nama }) {
  const [hasError, setHasError] = useState(false);
  const url = fotoUrl(foto);

  if (!url || hasError) {
    return (
      <div
        className="w-12 h-12 rounded-xl bg-[#faf3ed] border border-[#f0dccf] flex items-center justify-center text-warung-brown/60 shrink-0"
        aria-hidden="true"
      >
        <BoxIcon />
      </div>
    );
  }

  return (
    <div className="w-12 h-12 rounded-xl border border-[#f0dccf] overflow-hidden bg-white shrink-0">
      <img
        src={url}
        alt={nama}
        loading="lazy"
        className="w-full h-full object-cover"
        onError={() => setHasError(true)}
      />
    </div>
  );
}

const InfoIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#8a5a00"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
);

export default function Dashboard() {
  const [isOpen, updateWarungStatus, loadingStatus] = useWarungStatus();
  const [showModal, setShowModal] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [toggleError, setToggleError] = useState("");

  // PPL-20: State untuk barang jarang dibeli
  const [jdItems, setJdItems] = useState([]);
  const [jdLoading, setJdLoading] = useState(true);

  useEffect(() => {
    async function loadJdData() {
      setJdLoading(true);
      const data = await getBarangJarangDibeli(5);
      setJdItems(data || []);
      setJdLoading(false);
    }
    loadJdData();
  }, []);

  const maxTerjual = Math.max(
    ...jdItems.map((item) => Number(item.total_terjual || 0)),
    1,
  );

  async function handleToggleClick() {
    if (isOpen) {
      setShowModal(true);
    } else {
      setToggling(true);
      setToggleError("");
      try {
        await updateWarungStatus(true);
      } catch (err) {
        setToggleError(err.message);
      } finally {
        setToggling(false);
      }
    }
  }

  async function confirmCloseWarung() {
    setToggling(true);
    setToggleError("");
    setShowModal(false);
    try {
      await updateWarungStatus(false);
    } catch (err) {
      setToggleError(err.message);
    } finally {
      setToggling(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-cream/30">
      <Navbar showSearch={false} />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12">
        <header className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#3b1a0f] tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm sm:text-base text-gray-500 mt-1">
            Atur status warung hari ini & pantau performa produk.
          </p>
        </header>

        {/* Status Card Utama (PPL-08) */}
        {loadingStatus ? (
          <p className="text-sm text-gray-500 py-6" role="status">
            Memuat status warung...
          </p>
        ) : (
          <section
            className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 p-6 sm:p-8 rounded-2xl mb-8 transition shadow-xs ${
              isOpen
                ? "bg-[#ebc3ab]/50 border border-[#dfb39a]"
                : "bg-[#fee2e2]/70 border border-[#fecaca]"
            }`}
            aria-live="polite"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <span
                  className={`w-3.5 h-3.5 rounded-full shrink-0 ${
                    isOpen ? "bg-[#2e8b57]" : "bg-[#b91c1c]"
                  }`}
                  aria-hidden="true"
                />
                <h2
                  className={`text-xl sm:text-2xl font-extrabold ${
                    isOpen ? "text-[#22140d]" : "text-[#881337]"
                  }`}
                >
                  {isOpen ? "Warung BUKA" : "Warung TUTUP"}
                </h2>
              </div>
              <p className="text-sm sm:text-base text-[#4a3428] leading-relaxed">
                {isOpen
                  ? "Pembeli bisa melihat katalog dan membuat pesanan."
                  : "Pembeli hanya bisa melihat katalog. Pemesanan dikunci sampai warung dibuka lagi."}
              </p>
              {toggleError && (
                <p className="text-sm font-medium text-red mt-2" role="alert">
                  {toggleError}
                </p>
              )}
            </div>

            <div className="flex flex-col items-center gap-2 shrink-0 self-end sm:self-auto">
              <button
                type="button"
                role="switch"
                aria-checked={isOpen}
                aria-label={`Ubah status warung, saat ini warung ${isOpen ? "Buka" : "Tutup"}`}
                className={`relative inline-flex h-9 w-16 shrink-0 cursor-pointer rounded-full p-1 transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
                  isOpen ? "bg-[#2e8b57]" : "bg-[#b91c1c]"
                }`}
                onClick={handleToggleClick}
                disabled={toggling}
              >
                <span
                  className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                    isOpen ? "translate-x-7" : "translate-x-0"
                  }`}
                />
              </button>
              <span className="text-xs font-semibold text-warung-brown">
                {toggling ? "Memproses..." : isOpen ? "Buka" : "Tutup"}
              </span>
            </div>
          </section>
        )}

        {/* 2 Info Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <article className="bg-white border border-[#f0dccf] rounded-2xl p-5 shadow-xs">
            <h3 className="text-sm font-bold text-[#3b1a0f] mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#2e8b57]" /> Saat warung
              buka
            </h3>
            <ul className="text-xs sm:text-sm text-gray-600 space-y-1 list-disc list-inside">
              <li>Katalog tampil normal</li>
              <li>Pembeli bisa menambah ke keranjang dan checkout</li>
            </ul>
          </article>

          <article className="bg-white border border-[#f0dccf] rounded-2xl p-5 shadow-xs">
            <h3 className="text-sm font-bold text-[#3b1a0f] mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#b91c1c]" /> Saat warung
              tutup
            </h3>
            <ul className="text-xs sm:text-sm text-gray-600 space-y-1 list-disc list-inside">
              <li>
                Katalog menampilkan banner &ldquo;Warung Sedang Tutup&rdquo;
              </li>
              <li>Tombol keranjang dan checkout dinonaktifkan</li>
            </ul>
          </article>
        </section>

        {/* 5 Barang Terpopuler (PPL-19) */}
        <PopularProducts />

        {/* 5 Barang Jarang Dibeli (PPL-20) */}
        <section className="mt-8">
          <div className="mb-4">
            <h2 className="text-lg sm:text-xl font-bold text-[#3b1a0f]">
              5 Barang Jarang Dibeli
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Barang dengan penjualan paling sedikit, termasuk yang belum pernah
              terjual. Bahan evaluasi stok warung.
            </p>
          </div>

          <div className="bg-white border border-[#f0dccf] rounded-2xl p-4 sm:p-6 shadow-xs divide-y divide-[#f0dccf]/60">
            {jdLoading ? (
              <div className="py-12 text-center text-sm text-gray-500">
                Memuat data barang...
              </div>
            ) : jdItems.length === 0 ? (
              <div className="py-12 text-center text-sm text-gray-500">
                Belum ada data barang jarang dibeli.
              </div>
            ) : (
              jdItems.map((item, index) => {
                const terjual = Number(item.total_terjual || 0);
                const stok = Number(item.stok || 0);
                const progressWidth =
                  terjual > 0 ? Math.min((terjual / maxTerjual) * 100, 100) : 0;

                return (
                  <div
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                    key={item.id_barang || index}
                  >
                    <div className="flex items-center gap-3.5 flex-1 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500 shrink-0">
                        {index + 1}
                      </div>

                      <JdProductThumb
                        foto={item.foto_barang}
                        nama={item.nama_barang}
                      />

                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-[#3b1a0f] text-sm sm:text-base truncate">
                          {item.nama_barang}
                        </div>
                        <div className="text-xs text-gray-400 truncate mt-0.5">
                          {item.nama_kategori || "Umum"}
                        </div>
                        <div className="w-full max-w-xs h-2 bg-gray-100 rounded-full overflow-hidden mt-2">
                          <div
                            className="h-full bg-amber-500 rounded-full transition-all duration-300"
                            style={{ width: `${progressWidth}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center pl-10 sm:pl-0 shrink-0">
                      <div className="flex items-baseline gap-1 text-right">
                        <span className="font-extrabold text-[#3b1a0f] text-sm sm:text-base">
                          {terjual}
                        </span>
                        <span className="text-xs text-gray-500">
                          unit terjual
                        </span>
                      </div>

                      <div className="text-xs font-medium text-gray-500 mt-0.5">
                        {stok <= 0 ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
                            Stok Habis
                          </span>
                        ) : (
                          <span>Stok: {stok} pcs</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </main>

      <Footer />

      {/* Modal Dialog Konfirmasi Tutup Warung */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dashboard-modal-title"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#f0dccf] flex flex-col items-center text-center animate-in fade-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="w-12 h-12 rounded-full bg-red/10 flex items-center justify-center text-red mb-3"
              aria-hidden="true"
            >
              <LockIcon width={22} height={22} />
            </div>
            <h3
              id="dashboard-modal-title"
              className="text-lg font-bold text-[#3b1a0f] mb-2"
            >
              Tutup warung sekarang?
            </h3>
            <p className="text-sm text-gray-500 mb-6 leading-relaxed">
              Pembeli tidak bisa membuat pesanan baru sampai kamu membuka warung
              lagi. Pesanan yang sudah masuk tetap bisa diproses.
            </p>
            <div className="flex gap-3 w-full">
              <button
                type="button"
                className="flex-1 py-2.5 px-4 rounded-xl border border-[#e5d5c8] text-warung-brown font-semibold text-sm hover:bg-cream transition cursor-pointer"
                onClick={() => setShowModal(false)}
              >
                Batal
              </button>
              <button
                type="button"
                className="flex-1 py-2.5 px-4 rounded-xl bg-red hover:bg-primary text-white font-semibold text-sm transition shadow-xs cursor-pointer"
                onClick={confirmCloseWarung}
              >
                Ya, Tutup Warung
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
