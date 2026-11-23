import { useState } from 'react'

function formatRupiah(n) {
  return 'Rp ' + Number(n).toLocaleString('id-ID')
}

export default function ProductCard({ product, onAdd, adding = false, isWarungClosed = false }) {
  const [imgFailed, setImgFailed] = useState(false)
  const soldOut = product.stok <= 0

  return (
    <article className={`flex flex-col overflow-hidden border border-line rounded-2xl bg-white transition-shadow hover:shadow-md ${soldOut ? 'opacity-85' : ''}`}>
      <div className={`relative aspect-[3/2] flex items-center justify-center p-2 ${soldOut ? 'bg-[#f1f1f1]' : 'bg-white'}`}>
        {product.image && !imgFailed ? (
          <img
            src={product.image}
            alt={product.nama}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className={`w-full h-full object-contain block ${soldOut ? 'opacity-35' : ''}`}
          />
        ) : (
          <div className="w-full h-full bg-[#f1f1f1] rounded-lg" aria-hidden="true" />
        )}
        {soldOut && (
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 py-1 px-3 rounded-md bg-red text-white text-xs font-bold whitespace-nowrap shadow-sm">
            Stok Habis
          </span>
        )}
      </div>

      <div className="flex flex-col flex-1 p-4">
        <span className="self-start py-0.5 px-2.5 rounded-md bg-[#f7e6dc] text-ink text-xs font-medium">
          {product.kategori}
        </span>
        <h3 className="my-2 mb-1 text-base font-semibold text-ink line-clamp-2">
          {product.nama}
        </h3>
        <p className={`m-0 text-lg font-bold ${soldOut ? 'text-gray-600' : 'text-red'}`}>
          {formatRupiah(product.harga)}
        </p>
        <p className="mt-1 mb-3.5 text-xs sm:text-sm text-muted">
          Stok: {product.stok}
        </p>
        {onAdd && (
          isWarungClosed ? (
            <button
              type="button"
              className="mt-auto w-full h-11 flex items-center justify-center rounded-lg bg-[#d6deda] text-gray-500 font-semibold text-sm cursor-not-allowed"
              disabled
            >
              Warung Tutup
            </button>
          ) : (
            <button
              type="button"
              className="mt-auto w-full h-11 flex items-center justify-center rounded-lg bg-red text-white font-bold text-sm hover:bg-red-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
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
