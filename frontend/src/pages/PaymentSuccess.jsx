import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import { CheckIcon, ClockIcon } from "../components/icons.jsx";
import { getMockOrder, saveMockOrder } from "../services/mockCheckout.js";
import { getPaymentStatusApi } from "../services/cart.js";

function formatRupiah(value) {
  return `Rp ${Number(value).toLocaleString("id-ID")}`;
}

export default function PaymentSuccess() {
  const [order, setOrder] = useState(() => getMockOrder());
  const [checking, setChecking] = useState(false);
  const [checkMessage, setCheckMessage] = useState("");

  const isPaid = order?.statusPayment === "Dibayar";
  const isCOD = order?.paymentMethod?.toLowerCase() === "cod";

  async function checkPaymentStatus(silent = false) {
    if (!order?.id) return;
    if (!silent) setChecking(true);
    setCheckMessage("");

    try {
      const res = await getPaymentStatusApi(order.id, order.midtransOrderId);
      if (res && res.status_pembayaran) {
        const updated = {
          ...order,
          statusPayment: res.status_pembayaran,
          statusOrder: res.status_pesanan,
        };
        setOrder(updated);
        saveMockOrder(updated);

        if (!silent) {
          if (res.status_pembayaran === "Dibayar") {
            setCheckMessage(
              "Pembayaran berhasil diverifikasi! Pesanan sedang diproses.",
            );
          } else {
            setCheckMessage(
              "Pembayaran belum diterima oleh sistem toko. Silakan selesaikan pembayaran QRIS terlebih dahulu.",
            );
          }
        }
      }
    } catch (err) {
      if (!silent) {
        setCheckMessage(err.message || "Gagal memeriksa status pembayaran.");
      }
    } finally {
      if (!silent) setChecking(false);
    }
  }

  // Cek otomatis saat halaman pertama kali dimuat jika status masih belum dibayar
  useEffect(() => {
    if (order && order.statusPayment !== "Dibayar" && !isCOD) {
      checkPaymentStatus(true);
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#f9f9f9]">
      <Navbar />
      <main className="flex-1 w-full max-w-[700px] mx-auto px-6 py-10">
        {order ? (
          <section className="bg-white border border-line rounded-3xl p-6 sm:p-10 shadow-sm text-center">
            {isPaid ? (
              <>
                <span className="w-16 h-16 rounded-full bg-green-100 text-green-600 grid place-items-center mx-auto mb-4">
                  <CheckIcon />
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-ink mb-2">
                  Pembayaran berhasil
                </h1>
                <p className="text-sm sm:text-base text-muted mb-8 max-w-lg mx-auto">
                  Terima kasih. Pembayaranmu telah kami terima dan pesanan
                  sedang diproses.
                </p>
              </>
            ) : isCOD ? (
              <>
                <span className="w-16 h-16 rounded-full bg-green-100 text-green-600 grid place-items-center mx-auto mb-4">
                  <CheckIcon />
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-ink mb-2">
                  Pesanan Berhasil Dibuat
                </h1>
                <p className="text-sm sm:text-base text-muted mb-8 max-w-lg mx-auto">
                  Terima kasih. Pesanan COD Anda sudah masuk ke warung. Siapkan
                  uang pas saat pesanan diantar.
                </p>
              </>
            ) : (
              <>
                <span className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 grid place-items-center mx-auto mb-4">
                  <ClockIcon />
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-ink mb-2">
                  Menunggu Pembayaran QRIS
                </h1>
                <p className="text-sm sm:text-base text-muted mb-8 max-w-lg mx-auto">
                  Pesanan Anda telah dibuat. Silakan selesaikan pembayaran QRIS
                  melalui Midtrans agar pesanan segera diproses.
                </p>
              </>
            )}

            <dl className="bg-[#faf1ec] rounded-2xl p-5 mb-8 text-left space-y-3 divide-y divide-ink/10">
              <div className="flex justify-between items-center pt-2.5 first:pt-0 text-sm">
                <dt className="text-muted">No. pesanan</dt>
                <dd className="font-bold text-ink">#{order.id}</dd>
              </div>
              <div className="flex justify-between items-center pt-2.5 text-sm">
                <dt className="text-muted">
                  {isPaid ? "Total dibayar" : "Total tagihan"}
                </dt>
                <dd className="font-bold text-red text-base">
                  {formatRupiah(order.total)}
                </dd>
              </div>
              <div className="flex justify-between items-center pt-2.5 text-sm">
                <dt className="text-muted">Status pembayaran</dt>
                <dd>
                  <span
                    className={`px-3 py-1 rounded-full font-semibold text-xs ${isPaid ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}
                  >
                    {order.statusPayment || "Belum dibayar"}
                  </span>
                </dd>
              </div>
              <div className="flex justify-between items-center pt-2.5 text-sm">
                <dt className="text-muted">Status pesanan</dt>
                <dd>
                  <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 font-semibold text-xs">
                    {order.statusOrder}
                  </span>
                </dd>
              </div>
            </dl>

            <div className="flex flex-col gap-3 mb-8">
              {!isPaid && !isCOD && (order.snapToken || order.redirectUrl) && (
                <button
                  className="w-full h-12 rounded-xl bg-red text-white font-bold text-base hover:bg-red-dark transition-colors cursor-pointer flex items-center justify-center"
                  type="button"
                  onClick={() => {
                    if (window.snap && order.snapToken) {
                      window.snap.pay(order.snapToken, {
                        onSuccess: () => checkPaymentStatus(false),
                        onPending: () => checkPaymentStatus(false),
                        onError: () => checkPaymentStatus(false),
                        onClose: () => checkPaymentStatus(false),
                      });
                    } else if (order.redirectUrl) {
                      window.open(
                        order.redirectUrl,
                        "_blank",
                        "noopener,noreferrer",
                      );
                    }
                  }}
                >
                  Buka Pembayaran QRIS
                </button>
              )}

              {!isPaid && !isCOD && (
                <button
                  className="w-full h-12 rounded-xl bg-blue-600 text-white font-bold text-base hover:bg-blue-700 transition-colors cursor-pointer flex items-center justify-center disabled:opacity-50"
                  type="button"
                  onClick={() => checkPaymentStatus(false)}
                  disabled={checking}
                >
                  {checking ? "Memeriksa status..." : "Cek Status Pembayaran"}
                </button>
              )}

              {checkMessage && (
                <p className="m-0 p-3 bg-blue-50 border border-blue-200 text-blue-800 text-xs sm:text-sm rounded-lg font-medium">
                  {checkMessage}
                </p>
              )}

              <a
                className="w-full h-11 rounded-xl border border-red text-red font-bold text-sm hover:bg-red-50 transition-colors flex items-center justify-center"
                href="/pesanan-saya"
              >
                Lihat Pesanan
              </a>
              <Link
                className="text-red font-semibold text-sm hover:underline mt-2 inline-block"
                to="/"
              >
                Lanjut Belanja
              </Link>
            </div>

            <div
              className="text-left border-t border-line pt-6"
              id="detail-pesanan"
            >
              <h2 className="text-lg font-bold text-ink mb-4">
                Detail Pesanan
              </h2>
              <ul className="divide-y divide-[#f4e8e1] list-none p-0 m-0 mb-4">
                {order.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex justify-between items-center py-2 text-sm"
                  >
                    <span className="text-ink">
                      {item.nama}{" "}
                      <small className="text-muted">
                        ({item.quantity} x {formatRupiah(item.harga)})
                      </small>
                    </span>
                    <strong className="text-ink">
                      {formatRupiah(item.subtotal)}
                    </strong>
                  </li>
                ))}
              </ul>
              <div className="text-xs sm:text-sm text-muted space-y-1 pt-2 border-t border-[#f4e8e1]">
                <p className="m-0 flex justify-between">
                  Alamat pengiriman:{" "}
                  <span className="text-ink font-medium text-right max-w-[280px]">
                    {order.address}
                  </span>
                </p>
                <p className="m-0 flex justify-between">
                  Metode pembayaran:{" "}
                  <span className="text-ink font-medium">
                    {order.paymentMethod === "qris"
                      ? "QRIS"
                      : "Bayar di Tempat (COD)"}
                  </span>
                </p>
              </div>
            </div>
          </section>
        ) : (
          <section className="bg-white border border-line rounded-3xl p-8 sm:p-12 text-center shadow-sm">
            <h1 className="text-xl sm:text-2xl font-bold text-ink mb-2">
              Belum ada pesanan
            </h1>
            <p className="text-sm text-muted mb-6">
              Buat pesanan terlebih dahulu untuk melihat status pembayaran.
            </p>
            <Link
              className="inline-flex items-center justify-center h-11 px-6 rounded-lg bg-red text-white font-bold text-sm hover:bg-red-dark transition-colors"
              to="/keranjang"
            >
              Kembali ke Keranjang
            </Link>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
