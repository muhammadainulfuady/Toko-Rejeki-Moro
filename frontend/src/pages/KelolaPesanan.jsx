import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx"; 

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
    <div className="min-h-screen flex flex-col bg-[#f9f9f9]">
      <Navbar />

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-6 py-8">
        <div>
          <h1 className="text-ink text-2xl sm:text-3xl font-extrabold m-0 mb-1">Daftar Pesanan Masuk</h1>
          <p className="text-muted text-sm sm:text-base m-0 mb-6">
            Pesanan terbaru ada di paling atas. Klik Lihat Detail untuk memproses pesanan.
          </p>
        </div>
        
        {isLoading ? (
          <div className="text-center py-10 text-warung-brown-light w-full">
            Memuat data pesanan...
          </div>
        ) : dataPesanan.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 bg-white border border-line rounded-3xl text-center shadow-sm">
            <div className="w-16 h-16 rounded-full bg-red-50 text-red grid place-items-center mb-3">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 10V6C16 3.79086 14.2091 2 12 2C9.79086 2 8 3.79086 8 6V10M5 8H19L20 22H4L5 8Z" stroke="#c22e2e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M9 12V13C9 14.6569 10.3431 16 12 16C13.6569 16 15 14.6569 15 13V12" stroke="#c22e2e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h2 className="text-xl font-bold text-ink mb-1">Belum ada pesanan masuk</h2>
            <p className="text-sm text-muted">Pesanan dari pembeli akan muncul di sini.</p>
          </div>
        ) : (
          <>
            {/* Container Pencarian & Filter */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="flex-1 flex items-center gap-3 px-4 h-12 bg-white border border-line rounded-xl shadow-sm focus-within:border-red transition-colors">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0 text-muted">
                  <path d="M11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <input 
                  type="text" 
                  placeholder="Cari nama pemesan atau nomor pesanan..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full h-full border-none outline-none text-sm text-ink bg-transparent"
                />
              </div>
              
              <div className="h-12 bg-white border border-line rounded-xl shadow-sm px-3 flex items-center">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="border-none outline-none text-sm font-semibold text-ink bg-transparent cursor-pointer h-full"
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
            <div className="overflow-x-auto bg-white border border-line rounded-2xl shadow-sm">
              <div className="min-w-[760px]">
                <div className="grid grid-cols-[1fr_1.4fr_1fr_1.3fr_1.2fr_1fr] p-4 bg-[#faf1ec] text-xs font-bold text-ink tracking-wider border-b border-line">
                  <div>PESANAN</div>
                  <div>PEMESAN</div>
                  <div>TOTAL</div>
                  <div>PEMBAYARAN</div>
                  <div>STATUS</div>
                  <div>AKSI</div>
                </div>
                
                <div className="divide-y divide-[#f4e8e1]">
                  {paginatedPesanan.map((item, index) => (
                    <div className="grid grid-cols-[1fr_1.4fr_1fr_1.3fr_1.2fr_1fr] items-center p-4 text-sm hover:bg-gray-50/50 transition-colors" key={item.id_pesanan || index}>
                      <div>
                        <strong className="block text-ink text-sm">#{item.id_pesanan || startIndex + index + 1}</strong>
                        <span className="text-xs text-muted block truncate">
                          {item.waktu_pesan || "Tanggal tidak tersedia"}
                        </span>
                      </div>
                      <div>
                        <strong className="block text-ink text-sm">{item.nama_pemesan || "Nama Pemesan"}</strong>
                        <span className="text-xs text-muted block truncate">
                          {item.no_whatsapp || "-"}
                        </span>
                      </div>
                      <div>
                        <strong className="text-red font-bold text-sm sm:text-base">{formatRupiah(item.total_tagihan || 0)}</strong>
                      </div>
                      <div className="flex flex-col gap-1 items-start">
                        <span className="bg-[#f0dccf] text-ink px-2 py-0.5 rounded text-xs font-semibold">
                          {item.metode_pembayaran || "COD"}
                        </span>
                        <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-[0.7rem] font-medium">
                          {item.status_pembayaran || "Belum dibayar"}
                        </span>
                      </div>
                      <div>
                        <span className="inline-flex items-center gap-1.5 bg-[#fbf5f1] text-[#6b4a3a] px-3 py-1 rounded-full text-xs font-semibold border border-[#f0dccf]">
                          ● {item.status_pesanan || "Masuk Antrean"}
                        </span>
                      </div>
                      <div>
                        <button 
                          type="button"
                          onClick={() => navigate(`/kelola-pesanan/${item.id_pesanan}`)}
                          className="px-3.5 py-1.5 border border-red text-red rounded-lg font-bold text-xs hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          Lihat Detail
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* --- FITUR PAGINATION (FOOTER TABEL) --- */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-[#fbf5f1] border-t border-line text-xs sm:text-sm text-muted">
                  <div>
                    Menampilkan <strong>{paginatedPesanan.length}</strong> dari <strong>{totalItems}</strong> pesanan
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      className="px-3 py-1.5 rounded-lg border border-[#ddd] bg-white text-ink text-xs font-semibold hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                    >
                      Sebelumnya
                    </button>
                    
                    <span className="text-xs text-ink font-medium">
                      Hal <strong>{currentPage}</strong> dari <strong>{totalPages}</strong>
                    </span>
                    
                    <button
                      type="button"
                      className="px-3 py-1.5 rounded-lg border border-[#ddd] bg-white text-ink text-xs font-semibold hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                    >
                      Selanjutnya
                    </button>
                  </div>
                </div>

              </div>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}