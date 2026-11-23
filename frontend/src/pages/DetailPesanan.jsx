import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

export default function DetailPesanan() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [detail, setDetail] = useState(null);
  const [items, setItems] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState("Masuk Antrean");
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  
  // State untuk mengontrol muncul/tidaknya Alert Modal Pembatalan
  const [isAlertOpen, setIsAlertOpen] = useState(false);

  const statusColors = {
    "Masuk Antrean": { bg: "#fff6dd", border: "#f2dca0", dot: "#8a5a00", text: "#8a5a00" },
    "Sedang Diproses": { bg: "#e8f0fe", border: "#bcd2f7", dot: "#1a56c4", text: "#1a56c4" },
    "Sudah Selesai": { bg: "#e6f6ee", border: "#bfe8d2", dot: "#137a4a", text: "#137a4a" },
    "Dibatalkan": { bg: "#fde8e8", border: "#f5bcbc", dot: "#a81f1f", text: "#a81f1f" },
  };

  const formatRupiah = (angka) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(angka || 0);
  };

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const response = await fetch(`/app/v1/pesanan/detail?id_pesanan=${id}&id=${id}`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        });
        const result = await response.json();
        if (result.status === "OK" || result.status === "success" || result.data) {
          const data = result.data || {};
          const infoPesanan = data.pesanan || data;
          const listBarang = data.items || data.barang || data.detail_pesanan || infoPesanan.items || [];
          setDetail(infoPesanan);
          setItems(Array.isArray(listBarang) ? listBarang : []);
          setSelectedStatus(infoPesanan.status_pesanan || "Masuk Antrean");
        }
      } catch (error) {
        console.error("Gagal mengambil detail:", error);
      } finally {
        setIsLoading(false);
      }
    };
    if (id) fetchDetail();
  }, [id]);

  // Fungsi yang dipanggil saat klik "Perbarui Status" (Tombol Merah Utama)
  const handleUpdateClick = () => {
    if (selectedStatus === "Dibatalkan" && detail?.status_pesanan !== "Dibatalkan") {
      setIsAlertOpen(true);
    } else {
      processUpdate(selectedStatus);
    }
  };

  // Fungsi yang sesungguhnya menghubungi Backend PHP
  const processUpdate = async (statusToUpdate) => {
    setIsUpdating(true);
    try {
      const response = await fetch("/app/v1/pesanan/update_status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          id_pesanan: Number(id),
          status_pesanan: statusToUpdate,
        }),
      });
      const result = await response.json();
      
      if (response.ok && (result.status === "OK" || result.status === "success")) {
        setDetail((prev) => ({ ...prev, status_pesanan: statusToUpdate }));
      } else {
        console.error(result.message || "Gagal memperbarui status pesanan.");
      }
    } catch (error) {
      console.error("Gagal memperbarui:", error);
    } finally {
      setIsUpdating(false);
      setIsAlertOpen(false);
    }
  };

  const calculatedSubtotal = items.reduce((acc, item) => {
    const qty = Number(item.jumlah_beli ?? item.jumlah ?? item.qty ?? 1);
    const harga = Number(item.harga_satuan || item.harga || 0);
    return acc + Number(item.subtotal || qty * harga);
  }, 0);

  const subtotal = detail?.subtotal ?? calculatedSubtotal;
  const ongkir = detail?.ongkos_kirim ?? detail?.ongkir ?? 0;
  const totalTagihan = detail?.total_tagihan ?? subtotal + Number(ongkir);

  const currentStatusStyle = statusColors[selectedStatus] || statusColors["Masuk Antrean"];
  const databaseStatusStyle = statusColors[detail?.status_pesanan] || statusColors["Masuk Antrean"];

  // Cek apakah status di database sudah final ("Sudah Selesai" atau "Dibatalkan")
  const isFinalStatus =
    detail?.status_pesanan === "Sudah Selesai" ||
    detail?.status_pesanan === "Dibatalkan";

  return (
    <>
      <Navbar />

      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          type="button"
          onClick={() => navigate("/kelola-pesanan")}
          className="inline-flex items-center gap-2 text-sm font-semibold text-warung-brown hover:text-primary transition mb-4 cursor-pointer"
        >
          ← Kembali ke Daftar Pesanan
        </button>

        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#3b1a0f]">
            Detail Pesanan #{detail?.id_pesanan || id}
          </h1>
          <p className="text-sm sm:text-base text-gray-500 mt-1">
            Periksa isi pesanan sebelum diproses.
          </p>
        </div>

        {isLoading ? (
          <div className="py-20 text-center text-warung-brown font-medium">
            Memuat detail pesanan...
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6 items-start">
            {/* Left Column: Barang & Catatan */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              {/* Card Rincian Barang */}
              <div className="bg-white border border-[#f0dccf] rounded-2xl p-5 sm:p-6 shadow-xs">
                <h2 className="text-lg font-bold text-[#3b1a0f] mb-4">
                  Barang yang dipesan
                </h2>
                {items.length === 0 ? (
                  <div className="py-6 text-gray-500 text-sm">
                    Tidak ada rincian barang.
                  </div>
                ) : (
                  <div className="divide-y divide-[#f0dccf]">
                    {items.map((item, index) => {
                      const qty = Number(item.jumlah_beli ?? item.jumlah ?? item.qty ?? 1);
                      const harga = Number(item.harga_satuan || item.harga || 0);
                      return (
                        <div
                          key={index}
                          className="flex items-center justify-between py-4 first:pt-0 last:pb-0"
                        >
                          <div>
                            <p className="font-bold text-[#3b1a0f] text-sm sm:text-base">
                              {item.nama_barang || "Barang"}
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {qty} x {formatRupiah(harga)}
                            </p>
                          </div>
                          <p className="font-bold text-[#3b1a0f] text-sm sm:text-base">
                            {formatRupiah(item.subtotal || qty * harga)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Card Catatan dari Pembeli */}
              <div className="bg-[#fff9f0] border border-[#f7e3d0] rounded-2xl p-5 flex items-start gap-4">
                <div className="p-2.5 bg-[#fbe7ce] rounded-full text-amber-700 shrink-0">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 15C21 17 19 17 19 17H7L3 21V5C3 3 5 3 5 3H19C21 3 21 5 21 5V15Z" />
                  </svg>
                </div>
                <div>
                  <span className="text-xs font-bold tracking-wider text-amber-800 uppercase block mb-1">
                    Catatan dari Pembeli
                  </span>
                  <p className="text-sm text-[#3b1a0f] leading-relaxed">
                    {detail?.catatan_pesanan || detail?.catatan || "Tidak ada catatan."}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Status & Informasi Pembayaran */}
            <div className="flex flex-col gap-6">
              {/* Card Status Pesanan */}
              <div className="bg-white border border-[#f0dccf] rounded-2xl p-5 sm:p-6 shadow-xs">
                <h3 className="text-base font-bold text-[#3b1a0f] mb-4">
                  Status Pesanan
                </h3>

                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs text-gray-500">Status saat ini</span>
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border"
                    style={{
                      backgroundColor: databaseStatusStyle.bg,
                      borderColor: databaseStatusStyle.border,
                      color: databaseStatusStyle.text,
                    }}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: databaseStatusStyle.dot }}
                    />
                    {detail?.status_pesanan || "Masuk Antrean"}
                  </span>
                </div>

                {!isFinalStatus ? (
                  <>
                    <div className="mb-2">
                      <span className="text-xs text-gray-500">Ubah status</span>
                    </div>

                    <div className="relative mb-4">
                      <div
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="flex items-center justify-between p-2.5 border border-[#f0dccf] rounded-xl bg-white hover:bg-[#faf6f3] cursor-pointer transition"
                      >
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border"
                          style={{
                            backgroundColor: currentStatusStyle.bg,
                            borderColor: currentStatusStyle.border,
                            color: currentStatusStyle.text,
                          }}
                        >
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: currentStatusStyle.dot }}
                          />
                          {selectedStatus}
                        </span>
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#3b1a0f"
                          strokeWidth="2"
                        >
                          <polyline points="6 9 12 15 18 9"></polyline>
                        </svg>
                      </div>

                      {isDropdownOpen && (
                        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-[#f0dccf] rounded-xl shadow-lg z-20 py-1 overflow-hidden">
                          {Object.keys(statusColors).map((statusName) => (
                            <div
                              key={statusName}
                              className={`px-3 py-2 hover:bg-[#fbf4ee] cursor-pointer flex items-center transition ${
                                selectedStatus === statusName ? "bg-[#fbf4ee]" : ""
                              }`}
                              onClick={() => {
                                setSelectedStatus(statusName);
                                setIsDropdownOpen(false);
                              }}
                            >
                              <span
                                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border"
                                style={{
                                  backgroundColor: statusColors[statusName].bg,
                                  borderColor: statusColors[statusName].border,
                                  color: statusColors[statusName].text,
                                }}
                              >
                                <span
                                  className="w-2 h-2 rounded-full"
                                  style={{ backgroundColor: statusColors[statusName].dot }}
                                />
                                {statusName}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={handleUpdateClick}
                      disabled={isUpdating}
                      className="w-full py-2.5 bg-red hover:bg-primary text-white font-semibold text-sm rounded-xl transition shadow-xs disabled:opacity-50 cursor-pointer"
                    >
                      {isUpdating ? "Memperbarui..." : "Perbarui Status"}
                    </button>

                    <p className="text-xs text-gray-400 text-center mt-3">
                      Pembeli melihat perubahan ini di halaman Pesanan Saya.
                    </p>
                  </>
                ) : (
                  <div className="bg-[#fcf9f7] p-3.5 rounded-xl border border-[#f2e6dc] text-xs text-gray-500 mt-2 leading-relaxed">
                    Pesanan ini telah{" "}
                    <strong className="font-semibold text-[#3b1a0f]">
                      {detail?.status_pesanan?.toLowerCase()}
                    </strong>{" "}
                    dan tidak dapat diubah lagi.
                  </div>
                )}
              </div>

              {/* Card Info Ringkasan Pesanan */}
              <div className="bg-white border border-[#f0dccf] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col gap-3 text-sm">
                <h3 className="font-bold text-[#3b1a0f] pb-2 border-b border-[#f0dccf]">
                  Pesanan #{detail?.id_pesanan || id}
                </h3>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500">Waktu pesan</span>
                  <span className="font-medium text-[#3b1a0f]">
                    {detail?.waktu_pesan || "-"}
                  </span>
                </div>
                <div className="border-t border-[#f0dccf] my-1" />
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500">Pemesan</span>
                  <span className="font-semibold text-[#3b1a0f]">
                    {detail?.nama_pemesan || "-"}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500">No. WhatsApp</span>
                  <span className="font-medium text-[#3b1a0f]">
                    {detail?.no_whatsapp || "-"}
                  </span>
                </div>
                <div className="flex justify-between items-start gap-3 text-xs">
                  <span className="text-gray-500 shrink-0">Alamat</span>
                  <p className="text-right text-[#3b1a0f] font-medium break-words max-w-[200px]">
                    {detail?.alamat_pengiriman || detail?.alamat || "-"}
                  </p>
                </div>
                <div className="border-t border-[#f0dccf] my-1" />
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500">Metode bayar</span>
                  <span className="bg-[#f0dccf]/60 px-2.5 py-0.5 rounded-md font-semibold text-xs text-[#3b1a0f]">
                    {detail?.metode_pembayaran || "COD"}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500">Pembayaran</span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                    {detail?.status_pembayaran || "Belum dibayar"}
                  </span>
                </div>
                <div className="border-t border-[#f0dccf] my-1" />
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="font-medium text-[#3b1a0f]">
                    {formatRupiah(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500">Kurir</span>
                  <span className="font-medium text-[#3b1a0f]">
                    {detail?.kurir || "Kurir Toko"}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500">Ongkos kirim</span>
                  <span className="font-medium text-[#3b1a0f]">
                    {formatRupiah(ongkir)}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-[#f0dccf]">
                  <span className="font-bold text-[#3b1a0f]">Total</span>
                  <span className="font-extrabold text-base text-red">
                    {formatRupiah(totalTagihan)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />

      {/* =========================================
          POP-UP MODAL BATALKAN PESANAN
      ========================================= */}
      {isAlertOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#f0dccf] flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-150">
            <div className="w-14 h-14 rounded-full bg-red/10 flex items-center justify-center text-red mb-4">
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M12 8V12M12 16H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <h3 className="text-lg font-bold text-[#3b1a0f] mb-2">
              Batalkan pesanan #{detail?.id_pesanan || id}?
            </h3>

            <p className="text-sm text-gray-500 mb-6 leading-relaxed">
              Status berubah menjadi{" "}
              <span className="font-semibold text-red">Dibatalkan</span>, pembeli
              diberi tahu, dan stok barang dikembalikan. Tindakan ini tidak dapat
              diubah lagi.
            </p>

            <div className="flex gap-3 w-full">
              <button
                type="button"
                className="flex-1 py-2.5 px-4 rounded-xl border border-[#e5d5c8] text-warung-brown font-semibold text-sm hover:bg-cream transition cursor-pointer"
                onClick={() => setIsAlertOpen(false)}
              >
                Kembali
              </button>

              <button
                type="button"
                className="flex-1 py-2.5 px-4 rounded-xl bg-red hover:bg-primary text-white font-semibold text-sm transition shadow-xs disabled:opacity-50 cursor-pointer"
                onClick={() => processUpdate("Dibatalkan")}
                disabled={isUpdating}
              >
                {isUpdating ? "Memproses..." : "Ya, Batalkan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}