import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import WhatsAppButton from "../components/WhatsAppButton";

export default function DetailPesananSaya() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [detail, setDetail] = useState(null);
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Konfigurasi Badge Status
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
        }
      } catch (error) {
        console.error("Gagal mengambil detail pesanan pembeli:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) fetchDetail();
  }, [id]);

  const calculatedSubtotal = items.reduce((acc, item) => {
    const qty = Number(item.jumlah_beli ?? item.jumlah ?? item.qty ?? 1);
    const harga = Number(item.harga_satuan || item.harga || 0);
    return acc + Number(item.subtotal || qty * harga);
  }, 0);

  const subtotal = detail?.subtotal ?? calculatedSubtotal;
  const ongkir = detail?.ongkos_kirim ?? detail?.ongkir ?? 0;
  const totalTagihan = detail?.total_tagihan ?? subtotal + Number(ongkir);
  
  const currentStatus = detail?.status_pesanan || "Masuk Antrean";
  const statusStyle = statusColors[currentStatus] || statusColors["Masuk Antrean"];

  // Logika Lebar Progress Bar Timeline
  let progressWidth = "0%";
  if (currentStatus === "Sedang Diproses") progressWidth = "50%";
  if (currentStatus === "Sudah Selesai") progressWidth = "100%";
  
  // Status Dibatalkan menyembunyikan timeline
  const isCanceled = currentStatus === "Dibatalkan";

  return (
    <>
      <Navbar />

      <div className="flex flex-col items-center px-6 pb-16">
        <div className="max-w-[1000px] w-full pt-10">
          
          {/* TOMBOL KEMBALI */}
          <button
            type="button"
            onClick={() => navigate("/pesanan-saya")}
            className="flex items-center gap-1.5 text-warung-brown-light font-semibold text-sm mb-4 cursor-pointer hover:underline bg-transparent border-none p-0"
          >
            ← Kembali ke Pesanan Saya
          </button>

          {/* Header */}
          <div className="flex flex-col gap-1 mb-8">
            <h1 className="text-ink text-2xl sm:text-3xl font-extrabold m-0">Pesanan #{detail?.id_pesanan || id}</h1>
            <p className="text-muted text-sm sm:text-base m-0">
              Dipesan {detail?.waktu_pesan || "Tanggal tidak tersedia"}
            </p>
          </div>

          {isLoading ? (
            <div className="text-center py-10 text-warung-brown-light w-full">
              Memuat rincian pesanan...
            </div>
          ) : (
            <>
              {/* KOTAK ATAS: STATUS PESANAN & TIMELINE */}
              <div className="bg-white border border-line rounded-2xl p-5 sm:p-6 mb-6 shadow-sm">
                <div className="flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-[#f4e8e1]">
                  <h3 className="m-0 text-ink text-base sm:text-lg font-bold">Status Pesanan</h3>
                  {/* Badge Lencana Warna */}
                  <div
                    className="px-3.5 py-1.5 rounded-full flex items-center gap-1.5 border"
                    style={{ backgroundColor: statusStyle.bg, borderColor: statusStyle.border }}
                  >
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: statusStyle.dot }} />
                    <div className="text-xs font-bold" style={{ color: statusStyle.text }}>
                      {currentStatus}
                    </div>
                  </div>
                </div>

                {!isCanceled ? (
                  <div className="relative flex justify-between items-center my-6 sm:my-8 px-4 sm:px-12">
                    <div className="absolute left-8 right-8 top-4 -translate-y-1/2 h-1 bg-gray-200 z-0" />
                    <div className="absolute left-8 top-4 -translate-y-1/2 h-1 bg-green-500 z-0 transition-all duration-300" style={{ width: progressWidth }} />

                    {/* Step 1: Masuk Antrean */}
                    <div className="relative z-10 flex flex-col items-center gap-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${currentStatus === "Masuk Antrean" ? "bg-amber-500 text-white shadow-md ring-4 ring-amber-100" : "bg-green-500 text-white"}`}>
                        {currentStatus !== "Masuk Antrean" ? (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M20 6L9 17L4 12" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        ) : "1"}
                      </div>
                      <span className="text-xs font-semibold text-ink">
                        Masuk Antrean
                      </span>
                    </div>

                    {/* Step 2: Sedang Diproses */}
                    <div className="relative z-10 flex flex-col items-center gap-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${currentStatus === "Sedang Diproses" ? "bg-blue-600 text-white shadow-md ring-4 ring-blue-100" : currentStatus === "Sudah Selesai" ? "bg-green-500 text-white" : "bg-gray-200 text-gray-500"}`}>
                        {currentStatus === "Sudah Selesai" ? (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M20 6L9 17L4 12" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        ) : "2"}
                      </div>
                      <span className={`text-xs font-semibold ${currentStatus === "Sedang Diproses" || currentStatus === "Sudah Selesai" ? "text-ink" : "text-gray-400"}`}>
                        Sedang Diproses
                      </span>
                    </div>

                    {/* Step 3: Sudah Selesai */}
                    <div className="relative z-10 flex flex-col items-center gap-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${currentStatus === "Sudah Selesai" ? "bg-green-500 text-white shadow-md ring-4 ring-green-100" : "bg-gray-200 text-gray-500"}`}>
                        {currentStatus === "Sudah Selesai" ? (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M20 6L9 17L4 12" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        ) : "3"}
                      </div>
                      <span className={`text-xs font-semibold ${currentStatus === "Sudah Selesai" ? "text-ink" : "text-gray-400"}`}>
                        Sudah Selesai
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-3.5 bg-red-50 border border-red-200 rounded-2xl p-4 sm:p-5 mt-4">
                    <div className="shrink-0 text-red">
                      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 9V13M12 17H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="#a81f1f" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="text-red-700 font-bold text-sm sm:text-base">
                        Pemberitahuan: Pesanan #{detail?.id_pesanan || id} Dibatalkan oleh Warung
                      </div>
                      <div className="text-red-900 text-xs sm:text-sm">
                        Pesanan ini telah dibatalkan oleh pihak warung, sehingga pesanan Anda tidak jadi diproses.
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* GRID BAWAH: KIRI (Barang & Catatan) - KANAN (Ringkasan) */}
              <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr] gap-6 items-start">
                
                {/* Kolom Kiri */}
                <div className="flex flex-col gap-4">
                  <div className="bg-white border border-line rounded-2xl p-5 sm:p-6 shadow-sm">
                    <h3 className="m-0 mb-4 text-base sm:text-lg font-bold text-ink">Barang yang dipesan</h3>
                    {items.length === 0 ? (
                      <div className="text-muted text-sm">Tidak ada rincian barang.</div>
                    ) : (
                      <div className="divide-y divide-[#f4e8e1]">
                        {items.map((item, index) => {
                          const qty = Number(item.jumlah_beli ?? item.jumlah ?? item.qty ?? 1);
                          const harga = Number(item.harga_satuan || item.harga || 0);
                          return (
                            <div className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0" key={index}>
                              <div className="flex-1 min-w-0">
                                <div className="text-ink font-semibold text-sm sm:text-base line-clamp-1">{item.nama_barang || "Barang"}</div>
                                <div className="text-muted text-xs sm:text-sm mt-0.5">{qty} x {formatRupiah(harga)}</div>
                              </div>
                              <div className="text-ink font-bold text-sm sm:text-base whitespace-nowrap">
                                {formatRupiah(item.subtotal || qty * harga)}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Kotak Catatan Selalu Tampil Sesuai Desain */}
                  <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 sm:p-5">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-800 mb-2 tracking-wide uppercase">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z" stroke="#8a5a00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      CATATAN DARI PEMBELI
                    </div>
                    <p className="m-0 text-sm text-ink/90 leading-relaxed">
                      {detail?.catatan_pesanan || detail?.catatan || detail?.catatan_pembeli || "Tidak ada catatan."}
                    </p>
                  </div>
                </div>

                {/* Kolom Kanan */}
                <div className="p-5 sm:p-6 rounded-2xl bg-peach text-ink shadow-sm">
                  <h3 className="m-0 mb-4 text-base sm:text-lg font-bold">Ringkasan</h3>
                  
                  <div className="flex items-center justify-between text-sm mb-2.5">
                    <span>Subtotal</span>
                    <span className="font-semibold">{formatRupiah(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm mb-2.5">
                    <span>Ongkos kirim</span>
                    <span className="font-semibold">{formatRupiah(ongkir)}</span>
                  </div>
                  
                  <div className="my-3.5 pt-3 border-t border-ink/15"></div>
                  
                  <div className="flex items-center justify-between text-base mb-4 font-bold">
                    <span>Total</span>
                    <span className="text-lg text-ink">{formatRupiah(totalTagihan)}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs sm:text-sm pt-2 border-t border-ink/10">
                    <span>Metode bayar</span>
                    <span className="font-bold uppercase">
                      {detail?.metode_pembayaran || "COD"}
                    </span>
                  </div>
                </div>

              </div>
            </>
          )}

        </div>
      </div>
      <WhatsAppButton pesan="Halo Admin Toko Rejeki Moro, saya mau tanya soal pesanan saya." />
      <Footer />
    </>
  );
}