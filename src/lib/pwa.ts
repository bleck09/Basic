import { asset } from '@/lib/asset'
import { useSyncExternalStore } from 'react'

/** Instalación como app (PWA): registra el cascarón y ofrece "Instalar". */
type InstallEvent = Event & { prompt: () => Promise<unknown> }

let pending: InstallEvent | null = null
const listeners = new Set<() => void>()
const set = (event: InstallEvent | null) => {
  pending = event
  listeners.forEach((listener) => listener())
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  set(event as InstallEvent)
})
window.addEventListener('appinstalled', () => set(null))

// Solo en la versión publicada: en desarrollo guardaría archivos viejos.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => void navigator.serviceWorker.register(asset('sw.js')))
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

export function useInstall() {
  const event = useSyncExternalStore(subscribe, () => pending)
  // El iPhone no tiene botón de instalar: solo se explica cómo hacerlo.
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.matchMedia('(display-mode: standalone)').matches
  return {
    available: !!event || ios,
    ios,
    install: async () => {
      await event?.prompt()
      set(null)
    },
  }
}
