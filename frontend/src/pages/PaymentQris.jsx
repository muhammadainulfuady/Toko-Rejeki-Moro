import React from "react";
import Navbar from "../components/Navbar"; 
import Footer from "../components/Footer"; 

export default function PaymentQris() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f9f9f9]">
      <Navbar />
      
      <div className="flex-1 flex justify-center items-center py-12 px-6">
        <div className="bg-white border border-line rounded-3xl p-6 sm:p-8 max-w-md w-full text-center shadow-sm">
          <h1 className="text-xl sm:text-2xl font-bold text-ink mb-4">Bayar dengan QRIS</h1>
          
          <div className="flex items-center justify-center gap-2 mb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-semibold border border-amber-200">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Menunggu pembayaran
            </span>
            <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-600 text-xs font-semibold">
              Mode sandbox
            </span>
          </div>
          
          <div className="w-[244px] h-[244px] mx-auto bg-gray-100 flex items-center justify-center rounded-2xl font-bold text-gray-400 mb-6 border border-gray-200">
            QR Code Midtrans
          </div>
          
          <div className="mb-4">
            <div className="text-2xl font-extrabold text-ink">Rp 55.000</div>
          </div>
          
          <div className="mb-6">
            <p className="text-sm font-semibold text-muted">
              ⏳ Selesaikan dalam <span className="text-red font-bold">23:41</span>
            </p>
          </div>
          
          <div className="text-left space-y-3 mb-6 bg-[#faf1ec] p-4 rounded-xl text-xs sm:text-sm text-ink">
            <div className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-peach text-ink font-bold grid place-items-center shrink-0 text-xs">1</span>
              <p className="m-0">Buka aplikasi e-wallet atau mobile banking.</p>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-peach text-ink font-bold grid place-items-center shrink-0 text-xs">2</span>
              <p className="m-0">Pindai kode QR di atas.</p>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-peach text-ink font-bold grid place-items-center shrink-0 text-xs">3</span>
              <p className="m-0">Konfirmasi pembayaran sesuai total.</p>
            </div>
          </div>
          
          <button
            type="button"
            className="w-full h-11 rounded-lg bg-red text-white font-bold text-sm hover:bg-red-dark transition-colors cursor-pointer"
          >
            Simulasi Bayar Berhasil
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
}