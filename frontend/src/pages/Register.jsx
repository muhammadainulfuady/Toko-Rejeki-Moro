import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout.jsx'
import InputField from '../components/InputField.jsx'
import { register } from '../services/auth.js'

function validate({ nama, wa, password }) {
  const errors = {}
  if (!nama.trim()) errors.nama = 'Nama lengkap wajib diisi'
  if (!wa.trim()) errors.wa = 'Nomor WhatsApp wajib diisi'
  else if (!/^08\d{8,11}$/.test(wa.trim())) {
    errors.wa = 'Gunakan format 08xxxxxxxxxx (10-13 digit)'
  }
  if (!password) errors.password = 'Kata sandi wajib diisi'
  else if (password.length < 8) errors.password = 'Kata sandi minimal 8 karakter'
  return errors
}

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ nama: '', wa: '', password: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setLoading(true)
    try {
      await register({ nama: form.nama.trim(), wa: form.wa.trim(), password: form.password })
      navigate('/login')
    } catch (err) {
      setErrors({ wa: err.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Registrasi" subtitle="Daftarkan diri kamu">
      <form className="auth__form" onSubmit={handleSubmit} noValidate>
        <InputField
          label="Nama Lengkap"
          autoComplete="name"
          placeholder="Masukkan Nama Lengkap Kamu"
          value={form.nama}
          onChange={update('nama')}
          error={errors.nama}
        />
        <InputField
          label="Nomor WhatsApp"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="08xxxxxxxxxx"
          value={form.wa}
          onChange={update('wa')}
          error={errors.wa}
        />
        <InputField
          label="Kata Sandi"
          type="password"
          autoComplete="new-password"
          placeholder="Minimal 8 karakter"
          value={form.password}
          onChange={update('password')}
          error={errors.password}
        />
        <button className="btn" type="submit" disabled={loading}>
          {loading ? 'Memproses...' : 'Daftar'}
        </button>
      </form>

      <p className="auth__switch">
        Sudah memiliki akun?{' '}
        <Link className="auth__link" to="/login">Masuk</Link>
      </p>
    </AuthLayout>
  )
}
