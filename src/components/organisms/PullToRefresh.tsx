import { useEffect, useState } from 'react'
import { Icon } from '@/components/atoms/Icon'
import { cn } from '@/lib/cn'

/** Cuánto hay que bajar (ya con la resistencia) para que actualice. */
const LIMIT = 60

/** Gesto global del celular: jalar hacia abajo para actualizar, sin recargar la página. */
export function PullToRefresh({ onRefresh }: { onRefresh: () => Promise<unknown> }) {
  const [pull, setPull] = useState(0)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    // Sin rebote ni recarga del navegador: la barra se queda en su sitio.
    const root = document.documentElement
    root.style.overscrollBehaviorY = 'none'
    let from: { x: number; y: number } | null = null
    let distance = 0
    let working = false

    const move = (value: number) => {
      distance = value
      setPull(value)
    }
    const start = (event: TouchEvent) => {
      // Solo desde arriba del todo y fuera de las ventanas emergentes.
      const free = !working && window.scrollY <= 0 && !(event.target as Element).closest('dialog')
      from = free ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null
    }
    const drag = (event: TouchEvent) => {
      if (!from) return
      const x = event.touches[0].clientX - from.x
      const y = event.touches[0].clientY - from.y
      move(y > Math.abs(x) && window.scrollY <= 0 ? Math.min(y * 0.45, 90) : 0)
    }
    const end = async () => {
      from = null
      if (distance < LIMIT || working) return move(0)
      working = true
      setBusy(true)
      move(LIMIT)
      // Se ve girar un momento aunque los datos lleguen al instante.
      await Promise.allSettled([onRefresh(), new Promise((done) => setTimeout(done, 700))])
      working = false
      setBusy(false)
      move(0)
    }

    window.addEventListener('touchstart', start, { passive: true })
    window.addEventListener('touchmove', drag, { passive: true })
    window.addEventListener('touchend', end)
    window.addEventListener('touchcancel', end)
    return () => {
      root.style.overscrollBehaviorY = ''
      window.removeEventListener('touchstart', start)
      window.removeEventListener('touchmove', drag)
      window.removeEventListener('touchend', end)
      window.removeEventListener('touchcancel', end)
    }
  }, [onRefresh])

  // Ocupa un hueco entre la barra y el contenido: la barra no se mueve.
  return (
    <div
      role={pull ? 'status' : undefined}
      aria-label={pull ? (busy ? 'Actualizando' : 'Suelta para actualizar') : undefined}
      className="-mb-4 flex shrink-0 items-center justify-center overflow-hidden text-primary transition-[height] duration-150"
      style={{ height: pull }}
    >
      {!!pull && (
        <span className="flex" style={busy ? undefined : { rotate: `${pull * 4}deg`, opacity: pull / LIMIT }}>
          <Icon name="refresh" className={cn('size-7', busy && 'animate-spin')} />
        </span>
      )}
    </div>
  )
}
