import type { PointerEvent, ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { hero } from '../content'

const label = 'float rounded-xl border border-gold/60 bg-linear-to-br from-primary to-primary-dark px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-on-primary shadow-2xl md:rounded-2xl md:px-7 md:py-2 md:text-xl'

/** Dónde va cada etiqueta respecto de la foto (como en un cartel: junto a su corte). */
const spots = ['bottom-[90%] left-[24%] md:left-[21%]', 'bottom-[94%] left-[76%] md:left-[74%]', 'top-[91%] left-[42%] md:left-[39%]']
/** Cuánto se mueve cada corte al pasar el mouse: el de adelante, más. */
// La paleta y la pierna van algo juntas para que ninguna quede fuera de la tabla.
const depths = ['ml-[4%] [--depth:14px]', '-ml-[4%] [--depth:20px] [animation-delay:-1.6s]', '[--depth:36px] [animation-delay:-3.2s]']

// La carne sigue al mouse (en celular solo flota).
const tilt = (event: PointerEvent<HTMLElement>) => {
  if (event.pointerType !== 'mouse') return
  const box = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty('--x', String((event.clientX - box.left) / box.width - 0.5))
  event.currentTarget.style.setProperty('--y', String((event.clientY - box.top) / box.height - 0.5))
}

/** Texto en color con una raya dibujada a mano. */
function Underlined({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block bg-linear-to-r from-primary to-accent bg-clip-text text-transparent">
      {children}
      <svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden className="absolute -bottom-1.5 left-0 h-3 w-full text-accent">
        <path d="M3 9C50 3 130 1 197 6" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      </svg>
    </span>
  )
}

export function Hero() {
  return (
    <section onPointerMove={tilt} className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-5 pt-20 pb-6 text-center md:pt-24">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(at_50%_55%,var(--color-primary-soft),transparent_60%),radial-gradient(at_10%_90%,var(--color-accent-soft),transparent_45%)]" />
      {/* Celular: título, carne y segundo título. Computadora: textos a la izquierda y carne a la derecha. */}
      <div className="relative mx-auto flex w-full max-w-[84rem] flex-col items-center max-md:flex-1 max-md:justify-evenly md:grid md:grid-cols-2 md:grid-rows-[auto_auto] md:content-center md:gap-x-16 md:text-left">
        <h1 className="text-[clamp(2.5rem,13vw,3.5rem)] leading-none font-bold tracking-[-0.05em] md:col-start-1 md:row-start-1 md:self-end md:justify-self-start md:w-fit md:text-[clamp(2.5rem,6vw,5.75rem)]">
          <span className="block whitespace-nowrap">{hero.title}</span>
          {/* Manuscrita montada sobre el título, con un borde del color del fondo para que se lea. */}
          <span className="halo relative -mt-[0.25em] block font-script text-[1.1em] md:text-[1.5em] leading-none font-normal tracking-normal text-accent md:text-right">
            {hero.highlight}
          </span>
        </h1>
        <div className="relative w-full pt-12 pb-10 md:pt-16 md:pb-16 md:col-start-2 md:row-span-2 md:row-start-1 md:self-center md:text-center">
          {/* El ancho se limita también por el alto de la pantalla, para que las etiquetas no se muevan de su corte. */}
          <div className="relative mx-auto aspect-[695/470] w-[min(100%,48rem,66svh)] md:w-[min(84%,48rem,96svh)]">
            {hero.board ? (
              <img src={hero.board} alt="" className="absolute -top-[6%] -left-[4%] h-[120%] w-[108%] max-w-none md:-left-[10%] md:w-[120%]" />
            ) : (
              <>
                <div aria-hidden className="absolute inset-x-[6%] bottom-[2%] h-[42%] rounded-[50%] border-b-8 border-primary/15 bg-linear-to-b from-surface to-primary-soft shadow-2xl" />
                <div aria-hidden className="absolute inset-x-[16%] bottom-[10%] h-[24%] rounded-[50%] bg-[radial-gradient(closest-side,var(--color-overlay),transparent)]" />
              </>
            )}
            {hero.cuts.map((picture, i) => (
              <img
                key={picture}
                src={picture}
                alt={i ? '' : 'Paleta, pierna y chuletas de cerdo'}
                className={cn('float absolute inset-0 size-full object-contain max-md:left-[3.5%] pointer-fine:[transform:translate(calc(var(--x,0)*var(--depth)),calc(var(--y,0)*var(--depth)))] pointer-fine:transition-transform pointer-fine:duration-300', depths[i])}
              />
            ))}
            {hero.labels.map(([small, big], i) => (
              <div key={big} className={cn('absolute -translate-x-1/2', spots[i])}>
                <p className={label}>
                  {small} <span className="text-base font-bold text-gold uppercase md:text-2xl">{big}</span>
                </p>
              </div>
            ))}
          </div>
        </div>

        <p className="font-display text-lg font-bold tracking-tight md:col-start-1 md:row-start-2 md:mt-10 md:self-start md:justify-self-start md:text-3xl">
          {hero.place} <Underlined>{hero.city}</Underlined>
        </p>
      </div>
    </section>
  )
}
