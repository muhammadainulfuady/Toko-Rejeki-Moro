import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import "../styles/layout.css";
import "../styles/PesananSaya.css";
import WhatsAppButton from "../components/WhatsAppButton";

export default function PesananSaya() {
  const navigate = useNavigate();
  const [dataPesanan, setDataPesanan] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Konfigurasi warna untuk lencana (badge) status pesanan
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

  const canceledOrders = dataPesanan.filter((p) => p.status_pesanan === "Dibatalkan");
  const latestCanceledOrder = canceledOrders.length > 0 ? canceledOrders[0] : null;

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
        
        if (result.status === "OK" || result.status === "success" || result.data) {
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

      <div className="pesanan-saya-margin">
        <div className="pesanan-saya-container">
          
          <div className="pesanan-saya-header">
            <h1 className="pesanan-saya-title">Pesanan Saya</h1>
            <p className="pesanan-saya-subtitle">Pantau pesananmu sampai tahap mana.</p>
          </div>

          {/* Pemberitahuan Pesanan Dibatalkan oleh Warung */}
          {latestCanceledOrder && (
            <div className="pesanan-batal-notif-box">
              <div className="pesanan-batal-notif-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 9V13M12 17H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="#a81f1f" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="pesanan-batal-notif-content">
                <div className="pesanan-batal-notif-title">Pemberitahuan Pesanan Dibatalkan</div>
                <div className="pesanan-batal-notif-item">
                  Pesanan #{latestCanceledOrder.id_pesanan} telah dibatalkan oleh pihak warung. Pesanan tidak jadi diproses.
                </div>
              </div>
            </div>
          )}

          {isLoading ? (
            <div style={{ textAlign: "center", padding: "40px 0", color: "#6b4a3a", width: "100%" }}>
              Memuat daftar pesanan...
            </div>
          ) : dataPesanan.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 0", backgroundColor: "#fff", borderRadius: "16px", border: "1px solid #f0dccf", width: "100%" }}>
              <h3 style={{ color: "#3b1a0f", marginBottom: "8px" }}>Belum ada pesanan</h3>
              <p style={{ color: "#6b6b6b" }}>Yuk, mulai belanja dan penuhi kebutuhan warungmu!</p>
            </div>
          ) : (
            <div className="pesanan-list-container">
              {dataPesanan.map((item, index) => {
                const statusStyle = statusColors[item.status_pesanan] || statusColors["Masuk Antrean"];
                const qty = item.total_barang || item.jumlah_barang || 1;

                return (
                  <div className="pesanan-card" key={item.id_pesanan || index}>
                    
                    {/* Ikon Kiri */}
                    <div className="pesanan-icon-bg">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M16 10V6C16 3.79086 14.2091 2 12 2C9.79086 2 8 3.79086 8 6V10M5 8H19L20 22H4L5 8Z" stroke="#C62828" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>

                    {/* Info Tengah */}
                    <div className="pesanan-info">
                      <div className="pesanan-id">Pesanan #{item.id_pesanan || index + 1}</div>
                      <div className="pesanan-date">
                        {item.waktu_pesan || "Tanggal tidak tersedia"} · {qty} barang
                      </div>
                      {item.status_pesanan === "Dibatalkan" && (
                        <div className="pesanan-batal-indicator">
                          Pesanan dibatalkan oleh warung
                        </div>
                      )}
                    </div>

                    {/* Harga */}
                    <div className="pesanan-price">
                      {formatRupiah(item.total_tagihan || 0)}
                    </div>

                    {/* Badge Status */}
                    <div className="custom-status-pill" style={{ backgroundColor: statusStyle.bg, borderColor: statusStyle.border, padding: "6px 14px", borderRadius: "99px", display: "flex", alignItems: "center", gap: "6px" }}>
                      <div className="custom-status-dot" style={{ backgroundColor: statusStyle.dot, width: "8px", height: "8px", borderRadius: "50%" }} />
                      <div className="custom-status-text" style={{ color: statusStyle.text, fontSize: "13px", fontWeight: "600" }}>
                        {item.status_pesanan || "Masuk Antrean"}
                      </div>
                    </div>

                    {/* Tombol Aksi */}
                    {/* Kamu bisa mengarahkan ini ke halaman detail pembeli nantinya */}
                    <button 
                      className="btn-lihat-detail"
                      onClick={() => navigate(`/pesanan-saya/${item.id_pesanan}`)}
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