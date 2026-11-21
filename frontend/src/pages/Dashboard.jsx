import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getBarangJarangDibeli } from "../services/products";
import "../styles/dashboard.css";

const BoxIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8a5a3b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </svg>
);

const InfoIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8a5a00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
);

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const data = await getBarangJarangDibeli(5);
      setItems(data);
      setLoading(false);
    }
    loadData();
  }, []);

  const maxTerjual = Math.max(...items.map((item) => Number(item.total_terjual || 0)), 1);

  return (
    <div className="dashboard-page">
      <Navbar />

      <main className="dashboard-main">
        <section className="jd-section">
          <div className="jd-container">
            <div className="jd-header">
              <h2 className="jd-title">5 Barang Jarang Dibeli</h2>
              <p className="jd-subtitle">
                Barang dengan penjualan paling sedikit, termasuk yang belum pernah terjual. Bahan evaluasi stok warung.
              </p>
            </div>

            <div className="jd-card">
              {loading ? (
                <div className="jd-empty">Memuat data barang...</div>
              ) : items.length === 0 ? (
                <div className="jd-empty">Belum ada data barang jarang dibeli.</div>
              ) : (
                items.map((item, index) => {
                  const terjual = Number(item.total_terjual || 0);
                  const stok = Number(item.stok || 0);
                  const progressWidth = terjual > 0 ? Math.min((terjual / maxTerjual) * 100, 100) : 0;

                  return (
                    <div className="jd-row" key={item.id_barang || index}>
                      <div className="jd-rank">{index + 1}</div>

                      <div className="jd-icon-box">
                        <BoxIcon />
                      </div>

                      <div className="jd-info">
                        <div className="jd-name">{item.nama_barang}</div>
                        <div className="jd-category">{item.nama_kategori || "Umum"}</div>
                        <div className="jd-progress-track">
                          <div
                            className="jd-progress-fill"
                            style={{ width: `${progressWidth}%` }}
                          />
                        </div>
                      </div>

                      <div className="jd-sold">
                        <span className="jd-sold-count">{terjual}</span>
                        <span className="jd-sold-label">unit terjual</span>
                      </div>

                      <div className="jd-stock">
                        {stok <= 0 ? (
                          <span className="jd-badge-empty">
                            <span className="jd-dot" />
                            Stok Habis
                          </span>
                        ) : (
                          <span className="jd-stock-text">Stok: {stok} pcs</span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="jd-tip">
              <InfoIcon />
              <p className="jd-tip-text">
                Pertimbangkan promo atau kurangi stok untuk barang yang belum pernah terjual.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}