import { useEffect, useRef, type RefObject } from 'react'

/** Cuánto hay que bajar para que se cierre. */
const LIMIT = 90

/**
 * Cerrar una hoja del celular arrastrándola hacia abajo.
 * Se arrastra desde lo que tenga `data-drag` (la cabecera, o la hoja entera si es un menú corto).
 */
export function useSwipeClose(ref: RefObject<HTMLDialogElement | null>, onClose: () => void) {
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  }, [onClose])

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    let from: number | null = null
    let distance = 0
    let timer = 0
    const place = (y: number, animate: boolean) => {
      dialog.style.transition = animate ? 'translate 0.2s ease-out' : 'none'
      dialog.style.translate = y ? `0 ${y}px` : ''
    }
    const start = (event: TouchEvent) => {
      const zone = (event.target as Element).closest('[data-drag]')
      // Solo en celular, y si la hoja ya está arriba del todo (si no, se está leyendo).
      from = zone && dialog.scrollTop <= 0 && window.matchMedia('(width < 40rem)').matches ? event.touches[0].clientY : null
      distance = 0
    }
    const drag = (event: TouchEvent) => {
      if (from === null) return
      distance = Math.max(event.touches[0].clientY - from, 0)
      // Que no se desplace la página mientras se baja la hoja.
      if (distance && event.cancelable) event.preventDefault()
      place(distance, false)
    }
    const end = () => {
      if (from === null) return
      from = null
      if (distance < LIMIT) return place(0, true)
      place(dialog.offsetHeight, true)
      timer = window.setTimeout(() => {
        close.current()
        // Si no se llegó a cerrar, vuelve a su lugar.
        timer = window.setTimeout(() => place(0, true), 100)
      }, 180)
    }

    dialog.addEventListener('touchstart', start, { passive: true })
    dialog.addEventListener('touchmove', drag, { passive: false })
    dialog.addEventListener('touchend', end)
    dialog.addEventListener('touchcancel', end)
    return () => {
      window.clearTimeout(timer)
      dialog.removeEventListener('touchstart', start)
      dialog.removeEventListener('touchmove', drag)
      dialog.removeEventListener('touchend', end)
      dialog.removeEventListener('touchcancel', end)
    }
  }, [ref])
}
