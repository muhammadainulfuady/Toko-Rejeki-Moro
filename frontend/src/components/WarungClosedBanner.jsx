import { LockIcon } from './icons.jsx'
import '../styles/WarungBanner.css'

export default function WarungClosedBanner({ className = '' }) {
  return (
    <div className={`warung-closed-banner ${className}`} role="status">
      <div className="warung-closed-banner__icon">
        <LockIcon width={28} height={28} />
      </div>
      <div className="warung-closed-banner__content">
        <h3 className="warung-closed-banner__title">Warung Sedang Tutup</h3>
        <p className="warung-closed-banner__desc">
          Silakan memesan besok. Kamu tetap bisa melihat daftar barang.
        </p>
      </div>
    </div>
  )
}
