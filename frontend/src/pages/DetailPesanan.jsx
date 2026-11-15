import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import "../styles/layout.css";
import "../styles/DetailPesanan.css";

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
    const qty = Number(item.jumlah || item.qty || 1);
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

      <div className="detail-margin">
        <div className="detail-container">
          <button
            type="button"
            onClick={() => navigate("/kelola-pesanan")}
            style={{ background: "none", border: "none", color: "#6b4a3a", cursor: "pointer", fontSize: "14px", fontWeight: 600, marginBottom: "8px", padding: 0 }}
          >
            ← Kembali ke Daftar Pesanan
          </button>

          <div className="div-wrapper">
            <div className="text-wrapper">Detail Pesanan #{detail?.id_pesanan || id}</div>
          </div>
          <div className="div-wrapper">
            <p className="div">Periksa isi pesanan sebelum diproses.</p>
          </div>

          {isLoading ? (
            <div style={{ padding: "40px 0", color: "#6b4a3a", width: "100%", textAlign: "center" }}>Memuat detail pesanan...</div>
          ) : (
            <div className="container-2">
              <div className="container-3">
                <div className="background-border">
                  <div className="div-wrapper">
                    <div className="text-wrapper-2">Barang yang dipesan</div>
                  </div>
                  {items.length === 0 ? (
                    <div style={{ padding: "20px 0", color: "#6b6b6b" }}>Tidak ada rincian barang.</div>
                  ) : (
                    items.map((item, index) => {
                      const qty = Number(item.jumlah || item.qty || 1);
                      const harga = Number(item.harga_satuan || item.harga || 0);
                      return (
                        <div key={index} className={index === 0 ? "container-4" : "horizontal-border"}>
                          <div className="container-5">
                            <div className="text-wrapper-3">{item.nama_barang || "Barang"}</div>
                            <div className="text-wrapper-4">{qty} x {formatRupiah(harga)}</div>
                          </div>
                          <div className="container-5">
                            <div className="text-wrapper-3">{formatRupiah(item.subtotal || qty * harga)}</div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="background-border-2">
                  <div className="SVG">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                      <path d="M21 15C21 17 19 17 19 17H7L3 21V5C3 3 5 3 5 3H19C21 3 21 5 21 5V15Z" stroke="#8a5a00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div className="container-6">
                    <div className="catatan-dari-pembeli">CATATAN DARI PEMBELI</div>
                    <p className="p">{detail?.catatan || "Tidak ada catatan."}</p>
                  </div>
                </div>
              </div>

              <div className="container-7">
                {/* Tinggi kotak menyesuaikan otomatis jika status sudah final */}
                <div
                  className="background-border-3"
                  style={{ height: isFinalStatus ? "155px" : "303px", transition: "height 0.2s ease" }}
                >
                  <div className="heading"><div className="text-wrapper-5">Status Pesanan</div></div>
                  
                  <div className="container-8">
                    <div className="text-wrapper-6">Status saat ini</div>
                    <div className="custom-status-pill" style={{ backgroundColor: databaseStatusStyle.bg, borderColor: databaseStatusStyle.border }}>
                      <div className="custom-status-dot" style={{ backgroundColor: databaseStatusStyle.dot }} />
                      <div className="custom-status-text" style={{ color: databaseStatusStyle.text }}>
                        {detail?.status_pesanan || "Masuk Antrean"}
                      </div>
                    </div>
                  </div>
                  
                  {/* Jika BELUM selesai/dibatalkan, tampilkan dropdown & tombol update */}
                  {!isFinalStatus ? (
                    <>
                      <div className="container-9"><div className="text-wrapper-8">Ubah status</div></div>

                      <div className="custom-dropdown-container">
                        <div className="custom-dropdown-trigger" onClick={() => setIsDropdownOpen(!isDropdownOpen)}>
                          <div className="custom-status-pill" style={{ backgroundColor: currentStatusStyle.bg, borderColor: currentStatusStyle.border }}>
                            <div className="custom-status-dot" style={{ backgroundColor: currentStatusStyle.dot }} />
                            <div className="custom-status-text" style={{ color: currentStatusStyle.text }}>{selectedStatus}</div>
                          </div>
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3b1a0f" strokeWidth="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
                        </div>
                        {isDropdownOpen && (
                          <div className="custom-dropdown-menu">
                            {Object.keys(statusColors).map((statusName) => (
                              <div
                                key={statusName}
                                className={`custom-dropdown-item ${selectedStatus === statusName ? "active" : ""}`}
                                onClick={() => { setSelectedStatus(statusName); setIsDropdownOpen(false); }}
                              >
                                <div className="custom-status-pill" style={{ backgroundColor: statusColors[statusName].bg, borderColor: statusColors[statusName].border }}>
                                  <div className="custom-status-dot" style={{ backgroundColor: statusColors[statusName].dot }} />
                                  <div className="custom-status-text" style={{ color: statusColors[statusName].text }}>{statusName}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <button type="button" className="background-2" onClick={handleUpdateClick} disabled={isUpdating} style={{ border: "none", cursor: "pointer" }}>
                        <div className="text-wrapper-10">{isUpdating ? "Memperbarui..." : "Perbarui Status"}</div>
                      </button>

                      <div className="pembeli-melihat-wrapper">
                        <p className="pembeli-melihat">Pembeli melihat perubahan ini di halaman Pesanan Saya.</p>
                      </div>
                    </>
                  ) : (
                    /* Pesan keterangan saat status sudah terkunci */
                    <div className="pembeli-melihat-wrapper" style={{ top: "98px" }}>
                      <p className="pembeli-melihat">
                        Pesanan ini telah <strong>{detail?.status_pesanan?.toLowerCase()}</strong> dan tidak dapat diubah lagi.
                      </p>
                    </div>
                  )}
                </div>

                <div className="aside">
                  <div className="text-wrapper-11">Pesanan #{detail?.id_pesanan || id}</div>
                  <div className="container-11"><div className="text-wrapper-6">Waktu pesan</div><div className="text-wrapper-3">{detail?.waktu_pesan || "-"}</div></div>
                  <div className="separator" />
                  <div className="container-12"><div className="text-wrapper-6">Pemesan</div><div className="text-wrapper-3">{detail?.nama_pemesan || "-"}</div></div>
                  <div className="container-13"><div className="text-wrapper-6">No. WhatsApp</div><div className="text-wrapper-3">{detail?.no_whatsapp || "-"}</div></div>
                  <div className="container-14"><div className="text-wrapper-6">Alamat</div><p className="jl-rejeki-baru-no">{detail?.alamat || "-"}</p></div>
                  <div className="separator" />
                  <div className="container-12"><div className="text-wrapper-6">Metode bayar</div><div className="background-3"><div className="text-wrapper-12">{detail?.metode_pembayaran || "COD"}</div></div></div>
                  <div className="container-15"><div className="text-wrapper-6">Pembayaran</div><div className="background-border-6"><div className="background-4" /><div className="text-wrapper-13">{detail?.status_pembayaran || "Belum dibayar"}</div></div></div>
                  <div className="separator" />
                  <div className="container-12"><div className="text-wrapper-6">Subtotal</div><div className="text-wrapper-3">{formatRupiah(subtotal)}</div></div>
                  <div className="container-13"><div className="text-wrapper-6">Kurir</div><div className="text-wrapper-3">{detail?.kurir || "Kurir Toko"}</div></div>
                  <div className="container-13"><div className="text-wrapper-6">Ongkos kirim</div><div className="text-wrapper-3">{formatRupiah(ongkir)}</div></div>
                  <div className="container-13"><div className="text-wrapper-6">Total</div><div className="text-wrapper-14">{formatRupiah(totalTagihan)}</div></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <Footer />

      {/* =========================================
          POP-UP MODAL BATALKAN PESANAN
      ========================================= */}
      {isAlertOpen && (
        <div className="modal-overlay">
          <div className="background-shadow">
            <div className="modal-icon-bg">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 8V12M12 16H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="#a81f1f" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            
            <div className="heading">
              <div className="heading-text">Batalkan pesanan #{detail?.id_pesanan || id}?</div>
            </div>
            
            <div className="container">
              <p className="status-berubah">
                Status berubah menjadi <span className="status-bold">Dibatalkan</span>, pembeli diberi tahu, dan stok barang dikembalikan. Tindakan ini tidak dapat diubah lagi.
              </p>
            </div>
            
            <div className="modal-actions">
              <button 
                className="btn-cancel" 
                onClick={() => setIsAlertOpen(false)}
              >
                Kembali
              </button>
              
              <button 
                className="btn-confirm" 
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