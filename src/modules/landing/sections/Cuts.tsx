import { useState } from 'react'
import { SocialIcon } from '@/components/atoms/SocialIcon'
import { cn } from '@/lib/cn'
import { useReveal } from '@/lib/useReveal'
import { guide, products } from '../content'
import { PigMap } from './PigMap'

/** Guía de cortes: el cerdo con sus partes y una ficha por corte, con su uso. */
export function Cuts({ ask }: { ask: (name: string) => string }) {
  const [selected, setSelected] = useState('')
  const list = useReveal<HTMLDivElement>()

  // Al tocar una parte del cerdo se muestra su ficha.
  const select = (name: string) => {
    setSelected(name)
    document.getElementById(`corte-${name}`)?.scrollIntoView({ block: 'nearest' })
  }

  return (
    // En computadora: el cerdo a la izquierda y las fichas a la derecha, todo a la vista.
    <div ref={list} className="mx-auto max-w-6xl space-y-8 px-4 pt-24 pb-28 lg:grid lg:min-h-svh lg:max-w-none lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-10 lg:space-y-0 lg:px-12 lg:pt-28 lg:pb-32">
      <div className="space-y-8 lg:self-center lg:space-y-3">
      <header className="space-y-2 text-center">
        <h2 className="text-4xl leading-none font-bold tracking-[-0.05em] md:text-6xl">
          <span className="block">{guide.title}</span>
          <span className="halo relative -mt-[0.08em] block font-script text-[1.4em] leading-none font-normal tracking-normal text-accent">{guide.highlight}</span>
        </h2>
        <p className="text-muted md:text-lg">{guide.text}</p>
      </header>
        {/* En pantallas bajas el cerdo se achica para que no toque los bordes. */}
        <div className="lg:mx-auto lg:max-w-[calc((100svh-24rem)*1.45)]">
          <PigMap selected={selected} onSelect={select} />
        </div>
      </div>
      {/* En cada ficha: nombre, foto y para qué sirve. */}
      <div className="flex flex-wrap justify-center gap-3 md:gap-4 lg:content-stretch">
        {products.map((p) => (
          <article
            key={p.name}
            id={`corte-${p.name}`}
            data-reveal
            // Con mouse: al pasar por la ficha se marca su parte en el cerdo.
            onMouseEnter={() => setSelected(p.name)}
            onMouseLeave={() => setSelected('')}
            className={cn(
              'group flex w-[calc(50%-0.375rem)] flex-col items-center gap-2 rounded-2xl border border-gold/40 bg-linear-to-b from-primary to-primary-dark p-2.5 text-center text-on-primary shadow-xl shadow-shade/30 md:w-[calc(33.333%-0.667rem)] md:rounded-3xl md:p-3 lg:justify-center lg:gap-2 lg:px-2.5 lg:py-[clamp(0.75rem,2svh,1.25rem)] xl:w-[calc(25%-0.75rem)]',
              selected === p.name && 'ring-4 ring-gold',
            )}
          >
            <h3 className="text-lg tracking-wide uppercase md:text-xl xl:text-2xl">{p.name}</h3>
            {/* Resplandor blanco difuminado detrás de la carne; la foto queda entera. */}
            <div className="w-full lg:relative lg:max-h-44 lg:min-h-14 lg:flex-1 bg-[radial-gradient(closest-side,var(--color-on-primary),color-mix(in_oklab,var(--color-on-primary)_55%,transparent)_45%,transparent)]">
              <img src={p.picture} alt={p.name} loading="lazy" className="aspect-16/11 w-full object-contain transition duration-500 group-hover:scale-105 lg:absolute lg:inset-0 lg:aspect-auto lg:h-full" />
            </div>
            <p className="font-display text-xs font-bold tracking-[0.15em] text-gold uppercase md:text-sm md:tracking-[0.2em]">{guide.ideal}</p>
            <ul className="flex flex-wrap justify-center gap-1 md:gap-1.5">
              {p.dishes.map((dish) => (
                <li key={dish} className="rounded-full border border-on-primary/25 bg-on-primary/10 px-2 py-0.5 text-xs font-semibold xl:px-2.5 2xl:text-sm">
                  {dish}
                </li>
              ))}
            </ul>
          </article>
        ))}
        {/* Octava ficha: completa la cuadrícula (2 columnas en celular, 4 en pantalla ancha). */}
        <a
          data-reveal
          href={ask(guide.helpTopic)}
          target="_blank"
          rel="noreferrer"
          className="group flex w-[calc(50%-0.375rem)] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-primary/40 bg-bg p-3 text-center shadow-xl shadow-shade/10 hover:border-primary md:w-[calc(33.333%-0.667rem)] md:rounded-3xl xl:w-[calc(25%-0.75rem)]"
        >
          <span className="flex size-14 items-center justify-center rounded-full bg-whatsapp md:size-16 text-on-primary shadow-lg transition group-hover:scale-110">
            <SocialIcon name="whatsapp" className="size-8 md:size-9" />
          </span>
          <span className="font-display text-lg font-bold text-primary md:text-xl">{guide.help}</span>
          <span className="text-sm text-muted">{guide.helpText}</span>
          <span className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-on-primary">{guide.helpAction}</span>
        </a>
      </div>
    </div>
  )
}
