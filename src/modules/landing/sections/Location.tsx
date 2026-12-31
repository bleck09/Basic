import { Icon, type IconName } from '@/components/atoms/Icon'
import { appConfig } from '@/config/app'
import { cn } from '@/lib/cn'
import { hours, location } from '../content'

/** Pin del título: con un aro que lo rodea y su sombra en el piso. */
function PinMark() {
  return (
    <svg viewBox="0 0 64 74" aria-hidden className="h-12 shrink-0 drop-shadow-md md:h-16">
      <defs>
        <linearGradient id="pin-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--color-accent)" />
          <stop offset="1" stopColor="var(--color-primary)" />
        </linearGradient>
      </defs>
      <g fill="url(#pin-mark)">
        <path fillRule="evenodd" d="M32 3C19.3 3 9 13.1 9 25.6 9 41 32 62 32 62s23-21 23-36.4C55 13.1 44.7 3 32 3Zm0 11a12 12 0 1 1 0 24 12 12 0 0 1 0-24Z" />
        {/* El aro pasa por delante; el filo claro lo separa del pin. */}
        <path d="M8 22C-4 30 6 43 27 45c17 1.6 33-5 36-15-7 7-20 10-34 8C14 36 5 29 8 22Z" className="stroke-surface" strokeWidth="2.5" />
        <ellipse cx="32" cy="69.5" rx="11" ry="2.8" />
      </g>
    </svg>
  )
}

/** Tarjeta con su icono arriba. */
function Card({ icon, title, children }: { icon: IconName; title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl bg-surface p-3 text-center shadow-xl shadow-shade/10 md:gap-2 md:p-3">
      <span className="flex size-11 items-center justify-center rounded-2xl bg-linear-to-br from-accent to-primary text-on-primary shadow-md">
        <Icon name={icon} className="size-6" />
      </span>
      <p className="text-[0.65rem] font-bold tracking-widest text-muted uppercase md:text-xs">{title}</p>
      {children}
    </div>
  )
}

/** Ubicación: título, foto del local que se difumina y, abajo, dirección y horario en dos columnas. */
export function Location({ today, status }: { today?: (typeof hours)[number]; status: React.ReactNode }) {
  const fade = '[mask-image:linear-gradient(to_bottom,black_65%,transparent)]'
  return (
    <div className="flex flex-col items-center gap-4 bg-linear-to-b from-surface from-40% to-primary/15 px-4 pt-8 pb-10 md:gap-3">
      <header className="flex items-center justify-center gap-2 md:gap-4">
        <PinMark />
        <h2 className="text-3xl leading-none font-bold tracking-[-0.05em] whitespace-nowrap md:text-[clamp(2.5rem,8svh,3.75rem)]">
          {location.title} <span className="font-script text-[1.3em] leading-none font-normal tracking-normal text-accent">{location.highlight}</span>
        </h2>
      </header>

      {location.photo ? (
        <img src={location.photo} alt={`Frente de la tienda ${appConfig.name}`} loading="lazy" className={cn('aspect-4/3 w-full max-w-4xl object-cover md:aspect-auto md:h-[clamp(6rem,calc(100svh-35rem),26rem)]', fade)} />
      ) : (
        <div className={cn('flex aspect-4/3 w-full max-w-4xl flex-col items-center justify-center gap-3 rounded-t-3xl bg-linear-to-b from-primary/25 to-primary/10 md:aspect-auto md:h-[clamp(6rem,calc(100svh-35rem),26rem)]', fade)}>
          <img src={appConfig.illustration} alt="" loading="lazy" className="h-1/2 w-auto" />
          <p className="font-semibold text-primary">{location.pending}</p>
        </div>
      )}

      {/* Dos tarjetas parejas: dónde estamos y cuándo atendemos. */}
      <div className="grid w-full max-w-3xl grid-cols-2 gap-3 md:gap-5">
        <Card icon="pin" title="Dónde estamos">
          <p className="text-sm font-bold md:text-lg">{appConfig.company.address}</p>
          {status}
        </Card>
        <Card icon="clock" title="Horario">
          <dl className="my-auto w-full space-y-2">
            {hours.map((h) => (
              <div key={h.label} className={cn('rounded-2xl px-1 py-2', h === today ? 'bg-primary/10 text-primary' : 'text-text')}>
                <dt className="text-xs font-semibold md:text-sm">{h.label}</dt>
                <dd className="text-base font-bold whitespace-nowrap md:text-2xl">{h.open ? `${h.open} a ${h.close}` : 'Descanso'}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>

      {/* Botón principal de la sección: ancho completo, con un brillo que lo recorre. */}
      <a href={location.link} target="_blank" rel="noreferrer" className="group relative flex w-full max-w-3xl shrink-0 items-center justify-center gap-3 overflow-hidden rounded-full bg-linear-to-r from-primary to-accent p-2 text-lg font-bold text-on-primary shadow-xl shadow-primary/40 ring-4 ring-primary/15 transition hover:-translate-y-0.5 hover:ring-primary/30 active:translate-y-0.5 active:shadow-md md:text-xl">
        <span aria-hidden className="absolute inset-y-0 -left-1/3 w-1/4 -skew-x-12 bg-linear-to-r from-transparent via-on-primary/40 to-transparent motion-safe:animate-[shine_2.8s_ease-in-out_infinite]" />
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface text-primary">
          <Icon name="pin" className="size-6" />
        </span>
        <span className="flex-1 text-center">Cómo llegar</span>
        <span className="flex size-11 shrink-0 items-center justify-center motion-safe:animate-[nudge_1.6s_ease-in-out_infinite]">
          <Icon name="next" className="size-7" />
        </span>
      </a>
    </div>
  )
}
