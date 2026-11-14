import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import { CheckIcon, ClockIcon } from '../components/icons.jsx'
import { getMockOrder, saveMockOrder } from '../services/mockCheckout.js'
import { getPaymentStatusApi } from '../services/cart.js'
import '../styles/layout.css'
import '../styles/checkout.css'

function formatRupiah(value) {
  return `Rp ${Number(value).toLocaleString('id-ID')}`
}

export default function PaymentSuccess() {
  const [order, setOrder] = useState(() => getMockOrder())
  const [checking, setChecking] = useState(false)
  const [checkMessage, setCheckMessage] = useState('')

  const isPaid = order?.statusPayment === 'Dibayar'
  const isCOD = order?.paymentMethod?.toLowerCase() === 'cod'

  async function checkPaymentStatus(silent = false) {
    if (!order?.id) return
    if (!silent) setChecking(true)
    setCheckMessage('')

    try {
      const res = await getPaymentStatusApi(order.id, order.midtransOrderId)
      if (res && res.status_pembayaran) {
        const updated = {
          ...order,
          statusPayment: res.status_pembayaran,
          statusOrder: res.status_pesanan,
        }
        setOrder(updated)
        saveMockOrder(updated)

        if (!silent) {
          if (res.status_pembayaran === 'Dibayar') {
            setCheckMessage('Pembayaran berhasil diverifikasi! Pesanan sedang diproses.')
          } else {
            setCheckMessage('Pembayaran belum diterima oleh sistem toko. Silakan selesaikan pembayaran QRIS terlebih dahulu.')
          }
        }
      }
    } catch (err) {
      if (!silent) {
        setCheckMessage(err.message || 'Gagal memeriksa status pembayaran.')
      }
    } finally {
      if (!silent) setChecking(false)
    }
  }

  // Cek otomatis saat halaman pertama kali dimuat jika status masih belum dibayar
  useEffect(() => {
    if (order && order.statusPayment !== 'Dibayar' && !isCOD) {
      checkPaymentStatus(true)
    }
  }, [])

  return (
    <div className="page">
      <Navbar />
      <main className="container payment-success-page">
        {order ? (
          <section className="payment-success">
            {isPaid ? (
              <>
                <span className="payment-success__icon"><CheckIcon /></span>
                <h1>Pembayaran berhasil</h1>
                <p className="payment-success__intro">Terima kasih. Pembayaranmu telah kami terima dan pesanan sedang diproses.</p>
              </>
            ) : isCOD ? (
              <>
                <span className="payment-success__icon"><CheckIcon /></span>
                <h1>Pesanan Berhasil Dibuat</h1>
                <p className="payment-success__intro">Terima kasih. Pesanan COD Anda sudah masuk ke warung. Siapkan uang pas saat pesanan diantar.</p>
              </>
            ) : (
              <>
                <span className="payment-success__icon payment-success__icon--pending"><ClockIcon /></span>
                <h1>Menunggu Pembayaran QRIS</h1>
                <p className="payment-success__intro">Pesanan Anda telah dibuat. Silakan selesaikan pembayaran QRIS melalui Midtrans agar pesanan segera diproses.</p>
              </>
            )}

            <dl className="payment-success__summary">
              <div><dt>No. pesanan</dt><dd>#{order.id}</dd></div>
              <div><dt>{isPaid ? 'Total dibayar' : 'Total tagihan'}</dt><dd>{formatRupiah(order.total)}</dd></div>
              <div>
                <dt>Status pembayaran</dt>
                <dd>
                  <span className={`payment-status ${isPaid ? 'payment-status--paid' : 'payment-status--unpaid'}`}>
                    {order.statusPayment || 'Belum dibayar'}
                  </span>
                </dd>
              </div>
              <div>
                <dt>Status pesanan</dt>
                <dd><span className="payment-status payment-status--queue">{order.statusOrder}</span></dd>
              </div>
            </dl>

            <div className="payment-success__actions">
              {!isPaid && !isCOD && (order.snapToken || order.redirectUrl) && (
                <button
                  className="checkout-button checkout-button--block"
                  type="button"
                  onClick={() => {
                    if (window.snap && order.snapToken) {
                      window.snap.pay(order.snapToken, {
                        onSuccess: () => checkPaymentStatus(false),
                        onPending: () => checkPaymentStatus(false),
                        onError: () => checkPaymentStatus(false),
                        onClose: () => checkPaymentStatus(false),
                      })
                    } else if (order.redirectUrl) {
                      window.open(order.redirectUrl, '_blank', 'noopener,noreferrer')
                    }
                  }}
                >
                  Buka Pembayaran QRIS
                </button>
              )}

              {!isPaid && !isCOD && (
                <button
                  className="checkout-button checkout-button--block"
                  style={{ background: '#3b82f6', color: '#fff' }}
                  type="button"
                  onClick={() => checkPaymentStatus(false)}
                  disabled={checking}
                >
                  {checking ? 'Memeriksa status...' : 'Cek Status Pembayaran'}
                </button>
              )}

              {checkMessage && (
                <p className="payment-status-message">{checkMessage}</p>
              )}

              <a className="checkout-button checkout-button--block" href="#detail-pesanan">Lihat Pesanan</a>
              <Link className="payment-success__continue" to="/">Lanjut Belanja</Link>
            </div>

            <div className="payment-success__details" id="detail-pesanan">
              <h2>Detail Pesanan</h2>
              <ul>
                {order.items.map((item) => (
                  <li key={item.id}>
                    <span>{item.nama} <small>{item.quantity} x {formatRupiah(item.harga)}</small></span>
                    <strong>{formatRupiah(item.subtotal)}</strong>
                  </li>
                ))}
              </ul>
              <p>Alamat pengiriman <span>{order.address}</span></p>
              <p>Metode pembayaran <span>{order.paymentMethod === 'qris' ? 'QRIS' : 'Bayar di Tempat (COD)'}</span></p>
            </div>
          </section>
        ) : (
          <section className="checkout-empty">
            <h1>Belum ada pesanan</h1>
            <p>Buat pesanan terlebih dahulu untuk melihat status pembayaran.</p>
            <Link className="checkout-button" to="/keranjang">Kembali ke Keranjang</Link>
          </section>
        )}
      </main>
      <Footer />
    </div>
  )
}
