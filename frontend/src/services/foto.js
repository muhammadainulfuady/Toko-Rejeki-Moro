const BACKEND_BASE = (import.meta.env.VITE_BACKEND_URL || import.meta.env.VITE_API_URL || '')
  .replace(/\/app\/v1\/?$/, '')
  .replace(/\/$/, '')

export function fotoUrl(foto) {
  if (!foto) return null
  if (foto.startsWith('http')) return foto
  
  const prefix = BACKEND_BASE ? BACKEND_BASE : ''
  if (foto.startsWith('/')) return `${prefix}${foto}`
  if (foto.startsWith('uploads/')) return `${prefix}/${foto}`
  return `${prefix}/uploads/barang/${foto}`
}