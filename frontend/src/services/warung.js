import { useState, useEffect } from 'react'

const STORAGE_KEY = 'warung_status_buka'
const EVENT_KEY = 'warung_status_change'

/**
 * Mendapatkan status buka warung (boolean).
 * Default: true (Warung Buka).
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
 * Mengubah status buka warung dan menyiarkan perubahan ke seluruh komponen.
 * @param {boolean} isOpen
 */
export function setWarungStatus(isOpen) {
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

/**
 * React hook untuk membaca dan mereaksikan perubahan status buka/tutup warung.
 * @returns {[boolean, (isOpen: boolean) => void]}
 */
export function useWarungStatus() {
  const [isOpen, setIsOpen] = useState(getWarungStatus)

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

  return [isOpen, setWarungStatus]
}
