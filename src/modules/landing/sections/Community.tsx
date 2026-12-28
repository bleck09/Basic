import type { CSSProperties } from 'react'
import { SocialIcon, type SocialName } from '@/components/atoms/SocialIcon'
import { cn } from '@/lib/cn'
import { BrandMark } from '../ProductArt'

interface Network {
  name: SocialName
  label: string
  url: string
  color: string
}

// Lugares alrededor del logo.
const spots = ['top-0 left-1/2 -translate-x-1/2', 'right-0 top-1/2 -translate-y-1/2', 'bottom-0 left-1/2 -translate-x-1/2', 'left-0 top-1/2 -translate-y-1/2']
const faces = [
  { face: '👩', say: '¿Parrilla el finde?', spot: 'top-[10%] left-[6%]' },
  { face: '👨‍🍳', say: '¡Corte del día!', spot: 'top-[12%] right-[2%] [animation-delay:-2s]' },
  { face: '🧔', say: 'Hago mi pedido', spot: 'bottom-[10%] right-[6%] [animation-delay:-3.5s]' },
]

/** Redes del negocio girando alrededor de su logo. */
export function Community({ networks, title }: { networks: Network[]; title: string }) {
  return (
    <div className="grid items-center gap-10 md:grid-cols-2">
      <div data-item className="space-y-5 text-center md:text-left">
        <h2 className="text-4xl font-bold tracking-tight md:text-5xl">{title}</h2>
        <p className="text-lg text-muted">Ofertas y novedades en nuestras redes.</p>
        <ul className="flex flex-wrap justify-center gap-3 md:justify-start">
          {networks.map((n) => (
            <li key={n.name}>
              <a href={n.url} target="_blank" rel="noreferrer" className={`${n.color} inline-flex items-center gap-2 rounded-full px-5 py-3 font-bold text-on-primary shadow-lg transition hover:-translate-y-1`}>
                <SocialIcon name={n.name} /> {n.label}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div data-item aria-hidden style={{ '--i': 1 } as CSSProperties} className="relative mx-auto aspect-square w-full max-w-sm">
        <span className="absolute inset-7 rounded-full border-2 border-dashed border-primary/25 motion-safe:animate-[spin_50s_linear_infinite]" />
        <span className="absolute inset-20 rounded-full bg-linear-to-br from-primary-soft to-accent-soft" />
        <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 scale-[2.4]">
          <BrandMark />
        </span>
        {networks.slice(0, 4).map((n, i) => (
          <span key={n.name} className={cn('absolute', spots[i])}>
            <span className={`${n.color} float flex size-14 items-center justify-center rounded-full text-on-primary shadow-xl ring-4 ring-surface`}>
              <SocialIcon name={n.name} className="size-7" />
            </span>
          </span>
        ))}
        {faces.map((f) => (
          <span key={f.face} className={cn('float absolute flex flex-col items-center gap-1', f.spot)}>
            <span className="rounded-full bg-text px-3 py-1 text-xs font-bold whitespace-nowrap text-surface shadow-lg">{f.say}</span>
            <span className="flex size-12 items-center justify-center rounded-full bg-surface text-2xl shadow-xl">{f.face}</span>
          </span>
        ))}
      </div>
    </div>
  )
}
