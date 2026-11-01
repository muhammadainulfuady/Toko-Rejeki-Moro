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

// type="password" otomatis dapat tombol mata (tampilkan/sembunyikan).
// Prop `error` berisi teks error. Pakai `invalid` kalau hanya ingin border merah tanpa teks.
export default function InputField({ label, type = 'text', error, invalid, ...props }) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'
  const inputType = isPassword && visible ? 'text' : type
  const hasError = Boolean(error) || Boolean(invalid)

  const classes = [
    'field__input',
    isPassword ? 'field__input--password' : '',
    hasError ? 'field__input--error' : '',
  ].join(' ')

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>{label}</label>
      <div className="field__control">
        <input
          id={id}
          className={classes}
          type={inputType}
          aria-invalid={hasError ? 'true' : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="field__toggle"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
          >
            <EyeIcon off={visible} />
          </button>
        )}
      </div>
      {error && <p id={`${id}-error`} className="field__error" role="alert">{error}</p>}
    </div>
  )
}
