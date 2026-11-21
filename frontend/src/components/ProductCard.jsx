import { useState } from 'react'
import '../styles/beranda.css'

function formatRupiah(n) {
  return 'Rp ' + Number(n).toLocaleString('id-ID')
}

export default function ProductCard({ product, onAdd, adding = false, isWarungClosed = false }) {
  const [imgFailed, setImgFailed] = useState(false)
  const soldOut = product.stok <= 0

  return (
    <article className={'card' + (soldOut ? ' card--soldout' : '')}>
      <div className="card__media">
        {product.image && !imgFailed ? (
          <img
            src={product.image}
            alt={product.nama}
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="card__placeholder" aria-hidden="true" />
        )}
        {soldOut && <span className="card__badge">Stok Habis</span>}
      </div>

      <div className="card__body">
        <span className="card__category">{product.kategori}</span>
        <h3 className="card__name">{product.nama}</h3>
        <p className="card__price">{formatRupiah(product.harga)}</p>
        <p className="card__stock">Stok: {product.stok}</p>
        {onAdd && (
          isWarungClosed ? (
            <button
              type="button"
              className="cta cta--block cta--closed"
              disabled
            >
              Warung Tutup
            </button>
          ) : (
            <button
              type="button"
              className="cta cta--block"
              disabled={soldOut || adding}
              onClick={() => onAdd(product)}
            >
              {adding ? 'Menambahkan...' : 'Tambah ke Keranjang'}
            </button>
          )
        )}
      </div>
    </article>
  )
}
