import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout.jsx'
import InputField from '../components/InputField.jsx'
import { login } from '../services/auth.js'

export default function Login() {
  const navigate = useNavigate()
  const [wa, setWa] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!wa.trim() || !password) {
      setError('Nomor WhatsApp dan kata sandi wajib diisi')
      return
    }

    setLoading(true)
    try {
      await login({ wa: wa.trim(), password })
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Masuk Akun"
      subtitle="Silakan masukkan nomor WhatsApp dan kata sandi kamu"
    >
      <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
        <InputField
          label="Nomor WhatsApp"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="08xxxxxxxxxx"
          value={wa}
          onChange={(e) => setWa(e.target.value)}
          invalid={Boolean(error)}
        />
        <InputField
          label="Kata Sandi"
          type="password"
          autoComplete="current-password"
          placeholder="Masukkan kata sandi kamu"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={error}
        />
        <button
          className="h-12 border-0 rounded-lg bg-red text-white font-bold text-base hover:bg-red-dark focus-visible:outline-3 focus-visible:outline-ink focus-visible:outline-offset-2 disabled:opacity-70 disabled:cursor-not-allowed transition-colors cursor-pointer"
          type="submit"
          disabled={loading}
        >
          {loading ? 'Memproses...' : 'Masuk'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm sm:text-[0.95rem] text-ink">
        Belum punya akun?{' '}
        <Link className="font-bold text-red hover:underline" to="/register">Daftar di sini</Link>
      </p>
    </AuthLayout>
  )
}
