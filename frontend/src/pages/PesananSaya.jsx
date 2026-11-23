import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import WhatsAppButton from "../components/WhatsAppButton";

export default function PesananSaya() {
  const navigate = useNavigate();
  const [dataPesanan, setDataPesanan] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dismissedNotifId, setDismissedNotifId] = useState(null);

  // Konfigurasi warna untuk lencana (badge) status pesanan
  const statusColors = {
    "Masuk Antrean": {
      bg: "#fff6dd",
      border: "#f2dca0",
      dot: "#8a5a00",
      text: "#8a5a00",
    },
    "Sedang Diproses": {
      bg: "#e8f0fe",
      border: "#bcd2f7",
      dot: "#1a56c4",
      text: "#1a56c4",
    },
    "Sudah Selesai": {
      bg: "#e6f6ee",
      border: "#bfe8d2",
      dot: "#137a4a",
      text: "#137a4a",
    },
    Dibatalkan: {
      bg: "#fde8e8",
      border: "#f5bcbc",
      dot: "#a81f1f",
      text: "#a81f1f",
    },
  };

  const formatRupiah = (angka) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(angka || 0);
  };

  const canceledOrders = dataPesanan.filter(
    (p) => p.status_pesanan === "Dibatalkan",
  );
  const latestCanceledOrder =
    canceledOrders.length > 0 ? canceledOrders[0] : null;
  const showCanceledBanner =
    latestCanceledOrder && dismissedNotifId !== latestCanceledOrder.id_pesanan;

  useEffect(() => {
    const fetchRiwayatPesanan = async () => {
      try {
        // Asumsi endpoint untuk pembeli adalah riwayat.php
        const response = await fetch("/app/v1/pesanan/riwayat", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          credentials: "include", // Pastikan cookie sesi pembeli ikut terkirim
        });

        const result = await response.json();

        if (
          result.status === "OK" ||
          result.status === "success" ||
          result.data
        ) {
          setDataPesanan(result.data || []);
        } else {
          setDataPesanan([]);
        }
      } catch (error) {
        console.error("Gagal mengambil riwayat pesanan:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRiwayatPesanan();
  }, []);

  return (
    <>
      <Navbar />

      <div className="flex flex-col items-center px-6 pb-16">
        <div className="flex flex-col items-start max-w-[1000px] w-full pt-10">
          <div className="flex flex-col gap-2 mb-8">
            <h1 className="text-ink text-2xl sm:text-3xl font-extrabold m-0">
              Pesanan Saya
            </h1>
            <p className="text-muted text-sm sm:text-base m-0">
              Pantau pesananmu sampai tahap mana.
            </p>
          </div>

          {/* Pemberitahuan Pesanan Dibatalkan oleh Warung */}
          {showCanceledBanner && (
            <div className="flex items-start gap-3.5 bg-red-50 border border-red-200 rounded-2xl p-4 sm:p-5 mb-6 w-full">
              <div className="shrink-0 text-red mt-0.5">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M12 9V13M12 17H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
                    stroke="#a81f1f"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="flex flex-col gap-1 flex-1">
                <div className="text-red-700 font-bold text-sm sm:text-base">
                  Pemberitahuan Pesanan Dibatalkan
                </div>
                <div className="text-red-900 text-xs sm:text-sm">
                  Pesanan #{latestCanceledOrder.id_pesanan} telah dibatalkan
                  oleh pihak warung. Pesanan tidak jadi diproses.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDismissedNotifId(latestCanceledOrder.id_pesanan)}
                className="text-red-400 hover:text-red-700 font-bold text-sm p-1 cursor-pointer transition-colors"
                title="Tutup pemberitahuan"
                aria-label="Tutup pemberitahuan"
              >
                ✕
              </button>
            </div>
          )}

          {isLoading ? (
            <div className="text-center py-10 text-warung-brown-light w-full">
              Memuat daftar pesanan...
            </div>
          ) : dataPesanan.length === 0 ? (
            <div className="text-center py-14 bg-white rounded-2xl border border-line w-full">
              <h3 className="text-ink text-lg font-bold mb-2">
                Belum ada pesanan
              </h3>
              <p className="text-muted text-sm">
                Yuk, mulai belanja dan penuhi kebutuhan warungmu!
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4 w-full">
              {dataPesanan.map((item, index) => {
                const statusStyle =
                  statusColors[item.status_pesanan] ||
                  statusColors["Masuk Antrean"];
                const qty = item.total_barang ?? item.jumlah_barang ?? 1;

                return (
                  <div
                    className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5 p-5 bg-white border border-line rounded-2xl w-full shadow-sm hover:shadow-md transition-shadow sm:min-h-[88px]"
                    key={item.id_pesanan || index}
                  >
                    {/* Ikon Kiri */}
                    <div className="w-11 h-11 shrink-0 flex items-center justify-center rounded-xl bg-[#fbeee6]">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M16 10V6C16 3.79086 14.2091 2 12 2C9.79086 2 8 3.79086 8 6V10M5 8H19L20 22H4L5 8Z"
                          stroke="#C62828"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>

                    {/* Info Tengah */}
                    <div className="flex flex-col gap-1 flex-1 min-w-0 pr-2">
                      <div className="text-ink font-bold text-base leading-tight">
                        Pesanan #{item.id_pesanan || index + 1}
                      </div>
                      <div className="text-muted text-xs sm:text-sm">
                        {item.waktu_pesan || "Tanggal tidak tersedia"} · {qty}{" "}
                        barang
                      </div>
                      {item.status_pesanan === "Dibatalkan" && (
                        <div className="inline-block text-red-700 text-xs font-semibold mt-0.5">
                          Pesanan dibatalkan oleh warung
                        </div>
                      )}
                    </div>

                    {/* Harga (Rata Kanan & Lebar Kolom Tetap agar Sejajar Vertikal) */}
                    <div className="text-ink font-bold text-base sm:text-lg sm:w-36 sm:text-right shrink-0">
                      {formatRupiah(item.total_tagihan || 0)}
                    </div>

                    {/* Badge Status (Kolom Tetap agar Posisi Lurus Vertikal) */}
                    <div className="sm:w-[145px] flex items-center sm:justify-center shrink-0 w-full sm:w-auto">
                      <div
                        className="w-full sm:w-[145px] justify-center px-3.5 py-1.5 rounded-full flex items-center gap-1.5"
                        style={{
                          backgroundColor: statusStyle.bg,
                          borderColor: statusStyle.border,
                          borderWidth: "1px",
                        }}
                      >
                        <div
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: statusStyle.dot }}
                        />
                        <div
                          className="text-xs font-semibold whitespace-nowrap text-center"
                          style={{ color: statusStyle.text }}
                        >
                          {item.status_pesanan || "Masuk Antrean"}
                        </div>
                      </div>
                    </div>

                    {/* Tombol Aksi (Lebar Tetap agar Sejajar) */}
                    <button
                      className="inline-flex items-center justify-center h-9 px-4 sm:w-28 border border-red rounded-lg text-red font-bold text-sm hover:bg-red-50 transition-colors cursor-pointer w-full sm:w-auto shrink-0"
                      onClick={() =>
                        navigate(`/pesanan-saya/${item.id_pesanan}`)
                      }
                    >
                      Lihat Detail
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <WhatsAppButton pesan="Halo Admin Toko Rejeki Moro, saya mau tanya soal pesanan saya." />
      <Footer />
    </>
  );
}
