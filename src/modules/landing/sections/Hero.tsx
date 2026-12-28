import { asset } from '@/lib/asset'
import type { PointerEvent } from 'react'
import { Icon } from '@/components/atoms/Icon'
import { SocialIcon } from '@/components/atoms/SocialIcon'
import { cn } from '@/lib/cn'
import { brand, hero, products, services } from '../content'
import { BrandMark } from '../ProductArt'

const pill = 'inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 font-bold transition hover:-translate-y-0.5 max-md:text-sm md:px-7 md:py-3.5'
const floating = 'float absolute rounded-2xl border border-border bg-surface/95 shadow-2xl backdrop-blur'
const tile = 'float absolute size-12 rounded-2xl border-4 border-surface object-cover shadow-2xl md:size-24'

// El dibujo se inclina siguiendo al mouse.
const tilt = (event: PointerEvent<HTMLDivElement>) => {
  if (event.pointerType !== 'mouse') return
  const box = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty('--x', String((event.clientX - box.left) / box.width - 0.5))
  event.currentTarget.style.setProperty('--y', String((event.clientY - box.top) / box.height - 0.5))
}
const reset = (event: PointerEvent<HTMLDivElement>) => {
  event.currentTarget.style.removeProperty('--x')
  event.currentTarget.style.removeProperty('--y')
}

/** Escena de la portada: la tienda en el celular con tarjetas flotando. */
function Scene() {
  return (
    <div aria-hidden onPointerMove={tilt} onPointerLeave={reset} className="relative mx-auto w-full max-w-lg px-6 py-3 [perspective:1200px] md:px-10 md:py-8">
      <div className="absolute inset-4 rounded-full bg-linear-to-br from-primary/30 to-accent/30 blur-3xl" />
      <div className="relative mx-auto w-full max-w-60 rounded-[2rem] border border-border bg-surface p-3 shadow-2xl transition-transform duration-200 [transform:rotateY(calc(var(--x,0)*18deg-10deg))_rotateX(calc(var(--y,0)*-14deg+5deg))] md:max-w-80">
        <div className="flex items-center gap-2 px-1 pb-2 md:pb-3">
          <BrandMark />
          <span className="flex-1 text-sm font-bold uppercase">{brand.name}</span>
          <Icon name="menu" className="size-5 text-muted" />
        </div>
        <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-primary to-accent p-3 text-on-primary md:p-4">
          <img src={asset('landing/corte.webp')} alt="" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-linear-to-r from-shade/75 to-transparent" />
          <p className="relative text-xs font-semibold">Corte del día</p>
          <p className="relative text-xl font-bold md:text-2xl">Lomo</p>
          <div className="h-6 md:h-12" />
        </div>
        <ul className="space-y-2 py-2 max-md:[@media(max-height:760px)]:hidden md:py-3">
          {products.slice(0, 3).map((p) => (
            <li key={p.name} className="flex items-center gap-3 rounded-xl bg-bg p-1.5 max-md:last:hidden md:p-2">
              <img src={p.picture} alt="" className="size-8 rounded-lg object-cover md:size-10" />
              <span className="flex-1 text-sm font-bold">{p.name}</span>
              <span className="flex size-7 items-center justify-center rounded-full bg-primary font-bold text-on-primary">+</span>
            </li>
          ))}
        </ul>
        <p className="flex items-center justify-center gap-2 rounded-full bg-whatsapp py-2 max-md:[@media(max-height:760px)]:mt-2 md:py-2.5 text-sm font-bold text-on-primary">
          <SocialIcon name="whatsapp" className="size-4" /> Enviar pedido
        </p>
      </div>

      <div className={cn(floating, 'top-0 left-0 flex items-center gap-2 px-2 py-1.5 md:top-2 md:px-3 md:py-2')}>
        <span className="flex size-7 items-center justify-center rounded-full bg-success md:size-9 text-on-primary">
          <Icon name="check" className="size-5" />
        </span>
        <span className="text-sm font-bold">Pedido recibido</span>
      </div>
      <div className={cn(floating, 'right-0 bottom-12 w-32 p-2 [animation-delay:-2s] md:bottom-24 md:w-40 md:p-3')}>
        <p className="text-sm font-bold">🛵 En camino</p>
        <div className="mt-2 h-2 rounded-full bg-primary-soft">
          <div className="h-full w-3/4 rounded-full bg-linear-to-r from-primary to-accent" />
        </div>
      </div>
      <img src={asset('landing/parrilla.webp')} alt="" className={cn(tile, 'top-16 right-0 rotate-6 [animation-delay:-1s]')} />
      <img src={asset('landing/embutidos.webp')} alt="" className={cn(tile, 'bottom-4 left-0 -rotate-6 [animation-delay:-3s]')} />
    </div>
  )
}

export function Hero({ status }: { status: React.ReactNode }) {
  return (
    <section className="relative flex min-h-svh flex-col overflow-hidden px-5 pt-20 pb-3 md:pt-24 md:pb-6">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(at_85%_20%,var(--color-primary-soft),transparent_55%),radial-gradient(at_10%_90%,var(--color-accent-soft),transparent_45%)]" />
      <div className="relative mx-auto grid w-full max-w-7xl flex-1 content-center items-center gap-2 text-center md:gap-6 md:grid-cols-2 md:text-left">
        <div className="space-y-3 md:space-y-6">
          <p className="inline-block rounded-full border border-primary/20 bg-surface px-4 py-1.5 shadow-sm md:py-2">{status}</p>
          <h1 className="text-4xl leading-[1.05] font-bold tracking-tight md:text-7xl">
            {hero.title}{' '}
            <span className="relative inline-block bg-linear-to-r from-primary to-accent bg-clip-text text-transparent">
              {hero.highlight}
              <svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden className="absolute -bottom-1 left-0 h-3 w-full text-accent">
                <path d="M3 9C50 3 130 1 197 6" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="mx-auto max-w-md text-base text-muted md:mx-0 md:text-lg">{hero.text}</p>
          <div className="flex flex-wrap justify-center gap-2 md:justify-start md:gap-3">
            <a href="#productos" className={`${pill} bg-linear-to-r from-primary to-accent text-on-primary shadow-xl`}>
              Armar pedido <Icon name="next" />
            </a>
            <a href="#ubicacion" className={`${pill} group max-md:px-1`}>
              <span className="flex size-10 items-center justify-center rounded-full bg-surface md:size-12 text-primary shadow-lg transition group-hover:scale-110">
                <Icon name="pin" className="size-5" />
              </span>
              Cómo llegar
            </a>
          </div>
        </div>
        {hero.image ? <img src={hero.image} alt="" className="mx-auto w-full max-w-lg" /> : <Scene />}
      </div>
      <ul className="relative mx-auto mt-4 flex w-full max-w-7xl flex-wrap max-md:hidden justify-center gap-x-8 gap-y-3 text-sm font-bold text-muted md:justify-start">
        {services.map((s) => (
          <li key={s.label} className="flex items-center gap-2">
            <Icon name={s.icon} className="size-5 text-primary" /> {s.label}
          </li>
        ))}
      </ul>
    </section>
  )
}
