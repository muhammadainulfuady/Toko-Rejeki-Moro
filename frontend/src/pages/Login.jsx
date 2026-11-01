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
      <form className="auth__form" onSubmit={handleSubmit} noValidate>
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
        <button className="btn" type="submit" disabled={loading}>
          {loading ? 'Memproses...' : 'Masuk'}
        </button>
      </form>

      <p className="auth__switch">
        Belum punya akun?{' '}
        <Link className="auth__link" to="/register">Daftar di sini</Link>
      </p>
    </AuthLayout>
  )
}
