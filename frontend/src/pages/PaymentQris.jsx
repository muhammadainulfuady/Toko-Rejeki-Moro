import React from "react";
import "../styles/PaymentQris.css"; 
import Navbar from "../components/Navbar"; 
import Footer from "../components/Footer"; 

export default function PaymentQris() {
  return (
    <div className="section-halaman">
      <Navbar />
      
      {/* --- Mulai dari desain kartu QRIS Anima --- */}
      <div className="margin">
        <div className="background-border">
          <div className="heading">
            <div className="text-wrapper">Bayar dengan QRIS</div>
          </div>
          
          <div className="container">
            <div className="div">
              <div className="background" />
              <div className="text-wrapper-2">Menunggu pembayaran</div>
            </div>
            <div className="div-wrapper">
              <div className="text-wrapper-3">Mode sandbox</div>
            </div>
          </div>
          
          {/* Ganti gambar QR Code dengan kotak abu-abu sementara */}
          <div style={{ width: "244px", height: "244px", backgroundColor: "#e0e0e0", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "16px", fontWeight: "bold", color: "#888" }}>
            QR Code Midtrans
          </div>
          
          <div className="container-2">
            <div className="text-wrapper-4">Rp 55.000</div>
          </div>
          
          <div className="container-3">
            {/* Bagian ikon jam dihapus sementara, diganti teks atau emoji */}
            <p className="selesaikan-dalam">
              <span className="span"> ⏳ Selesaikan dalam </span>
              <span className="text-wrapper-5">23:41</span>
            </p>
          </div>
          
          <div className="list">
            <div className="item">
              <div className="background-2">
                <div className="text-wrapper-6">1</div>
              </div>
              <p className="text-wrapper-7">
                Buka aplikasi e-wallet atau mobile banking.
              </p>
            </div>
            <div className="item">
              <div className="background-2">
                <div className="text-wrapper-6">2</div>
              </div>
              <p className="text-wrapper-7">Pindai kode QR di atas.</p>
            </div>
            <div className="item">
              <div className="background-2">
                <div className="text-wrapper-6">3</div>
              </div>
              <div className="text-wrapper-7">
                Konfirmasi pembayaran sesuai total.
              </div>
            </div>
          </div>
          
          <div className="background-3">
            <div className="text-wrapper-8">Simulasi Bayar Berhasil</div>
          </div>
        </div>
      </div>
      {/* --- Akhir desain kartu QRIS Anima --- */}

      <Footer />
    </div>
  );
}