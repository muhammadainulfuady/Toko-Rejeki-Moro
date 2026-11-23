import { useState, useEffect } from 'react'
import { api } from './api.js'

const STORAGE_KEY = 'warung_status_buka'
const EVENT_KEY = 'warung_status_change'

/**
 * Mendapatkan status buka warung dari cache localStorage (boolean).
 * Default: true (Warung Buka) jika belum pernah di-fetch.
 */
export function getWarungStatus() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === null) return true
    return saved === 'true'
  } catch {
    return true
  }
}

/**
 * Menyimpan status buka warung ke localStorage dan menyiarkan perubahan
 * ke seluruh komponen yang sedang listen. Fungsi ini TIDAK memanggil API;
 * dipakai secara internal setelah API berhasil, atau oleh fetchWarungStatus.
 * @param {boolean} isOpen
 */
function broadcastStatus(isOpen) {
  const boolVal = Boolean(isOpen)
  try {
    localStorage.setItem(STORAGE_KEY, String(boolVal))
    window.dispatchEvent(
      new CustomEvent(EVENT_KEY, {
        detail: { isOpen: boolVal },
      })
    )
  } catch (err) {
    console.error('Gagal menyimpan status warung:', err)
  }
}

let lastWarungFetch = 0
let lastWarungStatus = null

/**
 * Fetch status warung terbaru dari backend (GET /warung/status),
 * simpan ke localStorage, dan siarkan ke seluruh komponen.
 * @returns {Promise<boolean>} status_buka terbaru
 */
export async function fetchWarungStatus() {
  const now = Date.now()
  if (lastWarungStatus !== null && now - lastWarungFetch < 5000) {
    return lastWarungStatus
  }
  const data = await api('/warung/status')
  const isOpen = Boolean(data.status_buka)
  lastWarungFetch = now
  lastWarungStatus = isOpen
  broadcastStatus(isOpen)
  return isOpen
}

/**
 * Ubah status buka/tutup warung via backend (POST /warung/update_status).
 * Khusus Penjual, wajib login.
 * @param {boolean} isOpen
 * @returns {Promise<boolean>} status_buka setelah diubah
 */
export async function updateWarungStatus(isOpen) {
  const boolVal = Boolean(isOpen)
  const data = await api('/warung/update_status', {
    method: 'POST',
    body: { status_buka: boolVal },
  })
  const newStatus = Boolean(data.status_buka)
  broadcastStatus(newStatus)
  return newStatus
}

/**
 * React hook untuk membaca dan mereaksikan perubahan status buka/tutup warung.
 * Saat mount, langsung fetch dari backend untuk memastikan data sinkron.
 * @returns {[boolean, (isOpen: boolean) => Promise<boolean>, boolean]}
 *   [isOpen, toggleStatus, loading]
 */
export function useWarungStatus() {
  const [isOpen, setIsOpen] = useState(getWarungStatus)
  const [loading, setLoading] = useState(true)

  // Fetch status terbaru dari backend saat komponen pertama kali mount
  useEffect(() => {
    let active = true
    fetchWarungStatus()
      .then((status) => {
        if (active) setIsOpen(status)
      })
      .catch((err) => {
        console.error('Gagal fetch status warung:', err)
        // Kalau gagal fetch, tetap pakai cache localStorage
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  // Listen perubahan dari tab/komponen lain
  useEffect(() => {
    function handleChange(e) {
      if (e?.detail?.isOpen !== undefined) {
        setIsOpen(e.detail.isOpen)
      } else {
        setIsOpen(getWarungStatus())
      }
    }

    function handleStorage(e) {
      if (e.key === STORAGE_KEY) {
        setIsOpen(getWarungStatus())
      }
    }

    window.addEventListener(EVENT_KEY, handleChange)
    window.addEventListener('storage', handleStorage)

    return () => {
      window.removeEventListener(EVENT_KEY, handleChange)
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  return [isOpen, updateWarungStatus, loading]
}
