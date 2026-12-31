import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

/**
 * stack: se queda quieta y la siguiente la tapa.
 * zoom: crece hasta llenar la pantalla.
 * cascade: sus [data-item] suben uno tras otro.
 * sides: los [data-from] entran desde los costados.
 * pop: los [data-item] aparecen creciendo.
 */
export type Effect = 'stack' | 'zoom' | 'cascade' | 'sides' | 'pop'

interface Props {
  /** Para los enlaces de la barra. */
  id?: string
  effect?: Effect
  className?: string
  children: ReactNode
}

const clamp = (n: number) => Math.min(1, Math.max(0, n))

/**
 * Hoja global de una página con efectos al desplazarse (ver estilos en theme.css).
 * Deja dos variables CSS para animar lo de adentro:
 * --enter (1 al asomar, 0 al llegar arriba) y --cover (0 libre, 1 tapada).
 */
export function Layer({ id, effect, className, children }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [top, setTop] = useState(0)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const move = () => {
      const screen = window.innerHeight
      const own = id ? node.previousElementSibling : null
      // Solo otra hoja puede taparla.
      const next = node.nextElementSibling?.matches('[data-layer]') ? node.nextElementSibling : null
      // Si la hoja es más alta que la pantalla, primero se recorre entera.
      setTop(Math.min(0, screen - node.offsetHeight))
      node.style.setProperty('--enter', String(own ? clamp(own.getBoundingClientRect().top / screen) : 0))
      node.style.setProperty('--cover', String(next ? clamp(1 - next.getBoundingClientRect().top / screen) : 0))
    }
    const size = new ResizeObserver(move)
    size.observe(node)
    const sight = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setSeen(true)
    }, { threshold: 0.3 })
    sight.observe(node)
    window.addEventListener('scroll', move, { passive: true })
    window.addEventListener('resize', move)
    return () => {
      size.disconnect()
      sight.disconnect()
      window.removeEventListener('scroll', move)
      window.removeEventListener('resize', move)
    }
  }, [id])

  return (
    <>
      {/* Marca fija del inicio: la hoja se mueve, ella no. */}
      {id && <div id={id} data-layer />}
      <div
        ref={ref}
        data-layer
        data-effect={effect}
        data-seen={seen}
        style={effect === 'stack' ? ({ '--top': `${top}px` } as CSSProperties) : undefined}
        className={cn('relative overflow-hidden', effect === 'stack' && 'motion-safe:sticky motion-safe:top-(--top)', className)}
      >
        <div className="layer-body">{children}</div>
        {effect === 'stack' && <div aria-hidden className="pointer-events-none absolute inset-0 bg-shade opacity-[calc(var(--cover,0)*0.7)] motion-reduce:hidden" />}
      </div>
    </>
  )
}
