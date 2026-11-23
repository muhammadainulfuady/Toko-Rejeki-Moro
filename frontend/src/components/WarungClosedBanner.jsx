import { LockIcon } from './icons.jsx'

export default function WarungClosedBanner({ className = '' }) {
  return (
    <div
      className={`flex items-center gap-4 bg-[#291e18] text-white p-4 sm:p-5 sm:px-6 rounded-2xl mb-6 shadow-[0_4px_12px_rgba(41,30,24,0.12)] ${className}`}
      role="status"
    >
      <div className="shrink-0 w-11 h-11 flex items-center justify-center text-white">
        <LockIcon width={28} height={28} />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="m-0 mb-1 text-base sm:text-lg font-bold text-white tracking-tight">
          Warung Sedang Tutup
        </h3>
        <p className="m-0 text-xs sm:text-sm text-[#e5dfda] leading-relaxed">
          Silakan memesan besok. Kamu tetap bisa melihat daftar barang.
        </p>
      </div>
    </div>
  )
}
