import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import "../styles/layout.css";
import "../styles/KelolaPesanan.css"; 

export default function KelolaPesanan() {
  const [dataPesanan, setDataPesanan] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  // State untuk Pencarian, Filter Status, dan Pagination
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua Status");
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 6;

  useEffect(() => {
    const fetchPesanan = async () => {
      try {
        const response = await fetch("/app/v1/pesanan/list", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        });

        const result = await response.json();
        
        if (result.status === "OK" || result.status === "success" || result.data) {
          setDataPesanan(result.data || []);
        } else {
          setDataPesanan([]);
        }
      } catch (error) {
        console.error("Gagal mengambil data pesanan:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPesanan();
  }, []);

  // Reset kembali ke halaman 1 setiap kali kata kunci pencarian atau filter status berubah
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  const formatRupiah = (angka) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0
    }).format(angka);
  };

  // Logika memfilter pesanan berdasarkan input pencarian dan pilihan status
  const filteredPesanan = dataPesanan.filter((item) => {
    const keyword = searchTerm.toLowerCase();
    const matchNama = (item.nama_pemesan || "").toLowerCase().includes(keyword);
    const matchId = String(item.id_pesanan || "").includes(keyword);
    const matchSearch = matchNama || matchId;

    const matchStatus =
      statusFilter === "Semua Status" || item.status_pesanan === statusFilter;

    return matchSearch && matchStatus;
  });

  // Perhitungan Pagination
  const totalItems = filteredPesanan.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedPesanan = filteredPesanan.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  return (
    <>
      <Navbar />

      <div className="margin">
        <div className="background-8">
          
          <div className="div-wrapper-3">
            <h1 className="text-wrapper-17">Daftar Pesanan Masuk</h1>
          </div>

          <div className="div-wrapper-3">
            <p className="text-wrapper-18">
              Pesanan terbaru ada di paling atas. Klik Lihat Detail untuk memproses pesanan.
            </p>
          </div>
          
          {isLoading ? (
            <div style={{ textAlign: "center", padding: "40px 0", color: "#6b4a3a", width: "100%" }}>
              Memuat data pesanan...
            </div>
          ) : dataPesanan.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M16 10V6C16 3.79086 14.2091 2 12 2C9.79086 2 8 3.79086 8 6V10M5 8H19L20 22H4L5 8Z" stroke="#c22e2e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M9 12V13C9 14.6569 10.3431 16 12 16C13.6569 16 15 14.6569 15 13V12" stroke="#c22e2e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h2>Belum ada pesanan masuk</h2>
              <p>Pesanan dari pembeli akan muncul di sini.</p>
            </div>
          ) : (
            <>
              {/* Container Pencarian & Filter */}
              <div className="search-container">
                <div className="label">
                  <div className="SVG">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19Z" stroke="#757575" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M21 21L16.65 16.65" stroke="#757575" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <div className="input">
                    <div className="div-wrapper">
                      <input 
                        type="text" 
                        className="text-wrapper" 
                        placeholder="Cari nama pemesan atau nomor pesanan..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ border: "none", outline: "none", width: "100%", background: "transparent" }}
                      />
                    </div>
                  </div>
                </div>
                
                <div className="options" style={{ padding: "0 14px" }}>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="text-wrapper-2"
                    style={{ border: "none", outline: "none", background: "transparent", cursor: "pointer", height: "100%" }}
                  >
                    <option value="Semua Status">Semua Status</option>
                    <option value="Masuk Antrean">Masuk Antrean</option>
                    <option value="Sedang Diproses">Sedang Diproses</option>
                    <option value="Sudah Selesai">Sudah Selesai</option>
                    <option value="Dibatalkan">Dibatalkan</option>
                  </select>
                </div>
              </div>
              
              {/* Tabel Pesanan */}
              <div className="background-border">
                <div className="header-row">
                  <div><span className="text-wrapper-header">PESANAN</span></div>
                  <div><span className="text-wrapper-header">PEMESAN</span></div>
                  <div><span className="text-wrapper-header">TOTAL</span></div>
                  <div><span className="text-wrapper-header">PEMBAYARAN</span></div>
                  <div><span className="text-wrapper-header">STATUS</span></div>
                  <div><span className="text-wrapper-header">AKSI</span></div>
                </div>
                
                {/* Looping Data Pesanan yang sudah dipotong per halaman (paginatedPesanan) */}
                {paginatedPesanan.map((item, index) => (
                  <div className="data-row" key={item.id_pesanan || index}>
                    <div>
                      <strong>#{item.id_pesanan || startIndex + index + 1}</strong>
                      <span style={{ fontSize: '12px', color: '#757575' }}>
                        {item.waktu_pesan || "Tanggal tidak tersedia"}
                      </span>
                    </div>
                    <div>
                      <strong>{item.nama_pemesan || "Nama Pemesan"}</strong>
                      <span style={{ fontSize: '12px', color: '#757575' }}>
                        {item.no_whatsapp || "-"}
                      </span>
                    </div>
                    <div>
                      <strong>{formatRupiah(item.total_tagihan || 0)}</strong>
                    </div>
                    <div>
                      <span style={{ backgroundColor: '#f0dccf', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>
                        {item.metode_pembayaran || "COD"}
                      </span>
                      <span style={{ backgroundColor: '#e0e0e0', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', marginTop: '4px' }}>
                        {item.status_pembayaran || "Belum dibayar"}
                      </span>
                    </div>
                    <div>
                      <span style={{ backgroundColor: '#fbf5f1', color: '#6b4a3a', padding: '6px 12px', borderRadius: '20px', fontSize: '12px' }}>
                        ● {item.status_pesanan || "Masuk Antrean"}
                      </span>
                    </div>
                    <div>
                      <button 
                        type="button"
                        onClick={() => navigate(`/kelola-pesanan/${item.id_pesanan}`)}
                        style={{ border: '1px solid #c22e2e', color: '#c22e2e', padding: '6px 16px', borderRadius: '8px', background: 'white', cursor: 'pointer' }}>
                        Lihat Detail
                      </button>
                    </div>
                  </div>
                ))}

                {/* --- FITUR PAGINATION (FOOTER TABEL) --- */}
                <div className="pagination-bar">
                  <div className="pagination-info">
                    Menampilkan <strong>{paginatedPesanan.length}</strong> dari <strong>{totalItems}</strong> pesanan
                  </div>
                  
                  <div className="pagination-controls">
                    <button
                      type="button"
                      className="pagination-btn"
                      onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                    >
                      Sebelumnya
                    </button>
                    
                    <span className="pagination-page">
                      Hal <strong>{currentPage}</strong> dari <strong>{totalPages}</strong>
                    </span>
                    
                    <button
                      type="button"
                      className="pagination-btn"
                      onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                    >
                      Selanjutnya
                    </button>
                  </div>
                </div>

              </div>
            </>
          )}

        </div>
      </div>

      <Footer />
    </>
  );
}