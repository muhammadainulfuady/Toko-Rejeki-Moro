import { useId, useState } from 'react'

function EyeIcon({ off }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
      <circle cx="12" cy="12" r="3" />
      {off && <line x1="3" y1="3" x2="21" y2="21" />}
    </svg>
  )
}

export default function InputField({ label, type = 'text', error, invalid, ...props }) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'
  const inputType = isPassword && visible ? 'text' : type
  const hasError = Boolean(error) || Boolean(invalid)

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm sm:text-[0.95rem] font-medium text-ink" htmlFor={id}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          className={`w-full h-12 border-2 rounded-lg bg-white text-center text-[#111] outline-none transition-colors ${
            isPassword ? 'px-12' : 'px-4'
          } ${hasError ? 'border-red' : 'border-transparent focus:border-red'}`}
          type={inputType}
          aria-invalid={hasError ? 'true' : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="absolute top-0 right-2 h-full w-10 flex items-center justify-center border-0 bg-transparent text-muted hover:text-ink cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-red"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
          >
            <EyeIcon off={visible} />
          </button>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} className="m-0 text-xs sm:text-sm text-red font-medium" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
