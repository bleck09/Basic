import { useEffect, useState, type PointerEvent, type ReactNode } from 'react'
import { Icon } from '@/components/atoms/Icon'
import { cn } from '@/lib/cn'

export interface Slide {
  title: string
  text: string
  image: string
}

interface Props<T extends Slide> {
  label: string
  slides: T[]
  /** Encabezado sobre el carrusel; `show` salta a una foto. */
  header?: (show: (index: number) => void) => ReactNode
  /** Botones de la foto elegida. */
  action?: (slide: T) => ReactNode
  /** Marca pequeña sobre una miniatura. */
  badge?: (slide: T) => string | undefined
}

const seconds = 6
const arrow = 'flex size-12 items-center justify-center rounded-full border border-on-primary/30 bg-on-primary/10 backdrop-blur transition hover:bg-on-primary/25'
const two = (n: number) => String(n).padStart(2, '0')

/** Carrusel global a pantalla completa: foto de fondo, detalle y miniaturas. */
export function Showcase<T extends Slide>({ label, slides, header, action, badge }: Props<T>) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [startX, setStartX] = useState(0)
  const slide = slides[index]
  const go = (next: number) => setIndex((next + slides.length) % slides.length)

  // Avanza solo, salvo que la persona lo esté usando o pida menos movimiento.
  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setTimeout(() => setIndex((i) => (i + 1) % slides.length), seconds * 1000)
    return () => clearTimeout(timer)
  }, [index, paused, slides.length])

  // En celular se cambia deslizando el dedo.
  const swipe = (event: PointerEvent) => {
    const distance = event.clientX - startX
    if (event.pointerType === 'touch' && Math.abs(distance) > 60) go(index + (distance < 0 ? 1 : -1))
  }

  const next = slides.map((_, i) => (index + i + 1) % slides.length).slice(0, -1)

  return (
    <div
      role="region"
      aria-roledescription="carrusel"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onPointerDown={(e) => setStartX(e.clientX)}
      onPointerUp={swipe}
      className="relative flex min-h-svh touch-pan-y flex-col overflow-hidden bg-shade text-on-primary"
    >
      {slides.map((s, i) => (
        <img key={s.title} src={s.image} alt="" loading="lazy" className={cn('absolute inset-0 size-full object-cover transition-all duration-1000', i === index ? 'scale-100 opacity-100' : 'scale-110 opacity-0')} />
      ))}
      <div aria-hidden className="absolute inset-0 bg-linear-to-t from-shade/95 via-shade/60 to-shade/40 md:bg-linear-to-r md:from-shade/95 md:via-shade/65 md:to-shade/20" />

      <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center gap-8 px-5 py-24 max-md:[@media(max-height:700px)]:gap-3 max-md:[@media(max-height:700px)]:pt-20 max-md:justify-between max-md:pb-24">
        {header?.(go)}
        <div className="grid items-end gap-6 md:grid-cols-[1fr_1.2fr] md:gap-8">
          <div key={slide.title} className="space-y-4">
            <h3 className="text-4xl font-bold tracking-tight md:text-6xl">{slide.title}</h3>
            <p className="md:text-lg">{slide.text}</p>
            {action?.(slide)}
            {/* En celular basta deslizar o tocar una miniatura. */}
            <div className="flex items-center gap-3 pt-2 max-md:hidden">
              <p className="rounded-full bg-on-primary/10 px-4 py-2 text-sm font-bold">
                {two(index + 1)} / {two(slides.length)}
              </p>
              <button type="button" aria-label="Anterior" onClick={() => go(index - 1)} className={arrow}>
                <Icon name="prev" className="size-5" />
              </button>
              <button type="button" aria-label="Siguiente" onClick={() => go(index + 1)} className={arrow}>
                <Icon name="next" className="size-5" />
              </button>
            </div>
          </div>

          <ul className="flex min-w-0 gap-3 overflow-x-auto py-2 md:gap-4 [scrollbar-width:none]">
            {next.map((i) => (
              <li key={slides[i].title} className="shrink-0">
                <button type="button" onClick={() => go(i)} className={cn(badge?.(slides[i]) ? 'border-4 border-accent' : 'border-2 border-on-primary/30', 'group relative block h-32 w-24 overflow-hidden rounded-2xl max-md:[@media(max-height:700px)]:h-20 text-left shadow-2xl transition hover:-translate-y-2 hover:border-on-primary md:h-80 md:w-52')}>
                  <img src={slides[i].image} alt="" loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-110" />
                  <span aria-hidden className="absolute inset-0 bg-linear-to-t from-shade/90 via-transparent" />
                  {badge?.(slides[i]) && <span className="absolute top-2 left-2 rounded-full bg-accent px-3 py-1 text-xs font-bold">{badge(slides[i])}</span>}
                  <span className="absolute inset-x-2 bottom-2 text-sm md:inset-x-3 md:bottom-3 md:text-base">
                    <span className="block text-xs font-bold opacity-80 max-md:hidden">{two(i + 1)}</span>
                    <span className="block font-bold">{slides[i].title}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
