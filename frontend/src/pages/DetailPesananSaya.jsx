import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import "../styles/layout.css";
import "../styles/DetailPesananSaya.css";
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
    const qty = Number(item.jumlah || item.qty || 1);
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

      <div className="pembeli-detail-margin">
        <div className="container-screen">
          
          {/* TOMBOL KEMBALI */}
          <button
            type="button"
            onClick={() => navigate("/pesanan-saya")}
            style={{ 
              background: "none", 
              border: "none", 
              color: "#6b4a3a", 
              cursor: "pointer", 
              fontSize: "14px", 
              fontWeight: 600, 
              padding: 0, 
              marginBottom: "16px",
              display: "flex",
              alignItems: "center",
              gap: "6px"
            }}
          >
            ← Kembali ke Pesanan Saya
          </button>

          {/* Header */}
          <div className="heading-2">
            <div className="text-wrapper-12">Pesanan #{detail?.id_pesanan || id}</div>
            <p className="text-wrapper-13">
              Dipesan {detail?.waktu_pesan || "Tanggal tidak tersedia"}
            </p>
          </div>

          {isLoading ? (
            <div style={{ padding: "40px 0", color: "#6b4a3a", width: "100%", textAlign: "center" }}>
              Memuat rincian pesanan...
            </div>
          ) : (
            <>
              {/* KOTAK ATAS: STATUS PESANAN & TIMELINE */}
              <div className="status-card-full">
                <div className="status-header">
                  <h3 className="status-title">Status Pesanan</h3>
                  {/* Badge Lencana Warna */}
                  <div style={{ backgroundColor: statusStyle.bg, borderColor: statusStyle.border, padding: "6px 14px", borderRadius: "99px", display: "inline-flex", alignItems: "center", gap: "6px", border: "1px solid" }}>
                    <div style={{ backgroundColor: statusStyle.dot, width: "8px", height: "8px", borderRadius: "50%" }} />
                    <div style={{ color: statusStyle.text, fontSize: "12.5px", fontWeight: "700" }}>
                      {currentStatus}
                    </div>
                  </div>
                </div>

                {!isCanceled ? (
                  <div className="timeline-container">
                    <div className="timeline-line-bg"></div>
                    <div className="timeline-line-progress" style={{ width: progressWidth }}></div>

                    {/* Step 1: Masuk Antrean */}
                    <div className="timeline-step">
                      <div className={`timeline-circle ${currentStatus === "Masuk Antrean" ? "active" : "completed"}`}>
                        {currentStatus !== "Masuk Antrean" && (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M20 6L9 17L4 12" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        )}
                      </div>
                      <span className={`timeline-text ${currentStatus === "Masuk Antrean" || currentStatus === "Sedang Diproses" || currentStatus === "Sudah Selesai" ? "active" : ""}`}>
                        Masuk Antrean
                      </span>
                    </div>

                    {/* Step 2: Sedang Diproses */}
                    <div className="timeline-step">
                      <div className={`timeline-circle ${currentStatus === "Sedang Diproses" ? "active" : currentStatus === "Sudah Selesai" ? "completed" : ""}`}>
                         {currentStatus === "Sudah Selesai" && (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M20 6L9 17L4 12" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        )}
                      </div>
                      <span className={`timeline-text ${currentStatus === "Sedang Diproses" || currentStatus === "Sudah Selesai" ? "active" : ""}`}>
                        Sedang Diproses
                      </span>
                    </div>

                    {/* Step 3: Sudah Selesai */}
                    <div className="timeline-step">
                      <div className={`timeline-circle ${currentStatus === "Sudah Selesai" ? "completed" : ""}`}>
                        {currentStatus === "Sudah Selesai" && (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M20 6L9 17L4 12" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        )}
                      </div>
                      <span className={`timeline-text ${currentStatus === "Sudah Selesai" ? "active" : ""}`}>
                        Sudah Selesai
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="pembeli-batal-alert-box">
                    <div className="pembeli-batal-alert-icon">
                      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 9V13M12 17H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="#a81f1f" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                    <div className="pembeli-batal-alert-content">
                      <div className="pembeli-batal-alert-title">
                        Pemberitahuan: Pesanan #{detail?.id_pesanan || id} Dibatalkan oleh Warung
                      </div>
                      <div className="pembeli-batal-alert-desc">
                        Pesanan ini telah dibatalkan oleh pihak warung, sehingga pesanan Anda tidak jadi diproses.
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* GRID BAWAH: KIRI (Barang & Catatan) - KANAN (Ringkasan) */}
              <div className="pembeli-detail-grid">
                
                {/* Kolom Kiri */}
                <div className="pembeli-detail-left">
                  <div className="info-card">
                    <h3 className="info-card-title">Barang yang dipesan</h3>
                    {items.length === 0 ? (
                      <div style={{ color: "#6b6b6b" }}>Tidak ada rincian barang.</div>
                    ) : (
                      items.map((item, index) => {
                        const qty = Number(item.jumlah || item.qty || 1);
                        const harga = Number(item.harga_satuan || item.harga || 0);
                        return (
                          <div className="item-row" key={index}>
                            <div className="item-info">
                              <div className="item-name">{item.nama_barang || "Barang"}</div>
                              <div className="item-qty-price">{qty} x {formatRupiah(harga)}</div>
                            </div>
                            <div className="item-subtotal">
                              {formatRupiah(item.subtotal || qty * harga)}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Kotak Catatan Selalu Tampil Sesuai Desain */}
                  <div className="catatan-card">
                    <div className="catatan-header">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z" stroke="#8a5a00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      CATATAN DARI PEMBELI
                    </div>
                    <p className="catatan-text">
                      {detail?.catatan || detail?.catatan_pembeli || "Tidak ada catatan."}
                    </p>
                  </div>
                </div>

                {/* Kolom Kanan */}
                <div className="pembeli-detail-right">
                  <div className="ringkasan-card">
                    <h3 className="info-card-title">Ringkasan</h3>
                    
                    <div className="summary-row">
                      <span>Subtotal</span>
                      <span className="summary-value">{formatRupiah(subtotal)}</span>
                    </div>
                    <div className="summary-row">
                      <span>Ongkos kirim</span>
                      <span className="summary-value">{formatRupiah(ongkir)}</span>
                    </div>
                    
                    <div className="summary-divider"></div>
                    
                    <div className="summary-total-row">
                      <span className="summary-total-label">Total</span>
                      <span className="summary-total-value">{formatRupiah(totalTagihan)}</span>
                    </div>

                    <div className="summary-row" style={{ marginBottom: 0 }}>
                      <span>Metode bayar</span>
                      <span className="summary-value" style={{ textTransform: "uppercase" }}>
                        {detail?.metode_pembayaran || "COD"}
                      </span>
                    </div>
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