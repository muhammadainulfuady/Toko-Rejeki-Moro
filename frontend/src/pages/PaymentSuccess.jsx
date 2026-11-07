import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import { CheckIcon } from '../components/icons.jsx'
import { getMockOrder } from '../services/mockCheckout.js'
import '../styles/layout.css'
import '../styles/checkout.css'

function formatRupiah(value) {
  return `Rp ${Number(value).toLocaleString('id-ID')}`
}

export default function PaymentSuccess() {
  const order = getMockOrder()

  return (
    <div className="page">
      <Navbar />
      <main className="container payment-success-page">
        {order ? (
          <section className="payment-success">
            <span className="payment-success__icon"><CheckIcon /></span>
            <h1>Pembayaran berhasil</h1>
            <p className="payment-success__intro">Terima kasih. Pesananmu sudah masuk ke warung.</p>

            <dl className="payment-success__summary">
              <div><dt>No. pesanan</dt><dd>#{order.id}</dd></div>
              <div><dt>Total dibayar</dt><dd>{formatRupiah(order.total)}</dd></div>
              <div>
                <dt>Status pembayaran</dt>
                <dd><span className="payment-status payment-status--paid">{order.statusPayment}</span></dd>
              </div>
              <div>
                <dt>Status pesanan</dt>
                <dd><span className="payment-status payment-status--queue">{order.statusOrder}</span></dd>
              </div>
            </dl>

            <a className="checkout-button checkout-button--block" href="#detail-pesanan">Lihat Pesanan</a>
            <Link className="payment-success__continue" to="/">Lanjut Belanja</Link>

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
