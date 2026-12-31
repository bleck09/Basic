import { cn } from '@/lib/cn'
import { anatomy, type PigPart, type PigStep } from '../content'

const place = {
  left: '-translate-x-full -translate-y-1/2',
  right: '-translate-y-1/2',
  top: '-translate-x-1/2 -translate-y-full',
  on: '-translate-x-1/2 -translate-y-1/2',
}

/** La línea sale del nombre, hace un codo y llega al punto. */
function line({ dot, text: [x, y], side }: PigPart) {
  const start = side === 'right' ? [[x, y], [x - 14, y]] : side === 'left' ? [[x, y], [x + 12, y]] : [[x, y + 2]]
  return [...start, dot].join(' ')
}

/** Punto rojo y blanco que crece y se achica suave. Dibujado en SVG para que quede exacto a cualquier tamaño. */
function Dot() {
  return (
    <span className="flex size-2 rounded-full shadow-[0_0_0.5rem_var(--color-shade)] motion-safe:animate-[beat_2.2s_ease-in-out_infinite] md:size-4">
      <svg viewBox="0 0 16 16" aria-hidden className="size-full">
        <circle cx="8" cy="8" r="7" strokeWidth="2" className="fill-primary stroke-surface" />
        <circle cx="8" cy="8" r="2.75" className="fill-surface" />
      </svg>
    </span>
  )
}

/** Foto con sus puntos, nombres y líneas. En celular usa su propio acomodo. */
function Figure({ step, phone, className }: { step: PigStep; phone?: boolean; className?: string }) {
  const [vx, vy, vw, vh] = (phone && step.phoneView) || step.view
  const [bx, by, bw, bh] = step.box
  const parts = step.parts.map((p) => (phone && p.phone ? { ...p, ...p.phone } : p))
  const at = ([x, y]: [number, number]) => ({ left: `${((x - vx) / vw) * 100}%`, top: `${((y - vy) / vh) * 100}%` })
  return (
    <div className={cn('@container relative w-full', className)} style={{ aspectRatio: `${vw} / ${vh}` }}>
      <img
        src={step.picture}
        alt={step.title}
        loading="lazy"
        className="absolute [filter:drop-shadow(0_0_0.6rem_color-mix(in_oklab,var(--color-shade)_22%,transparent))_drop-shadow(0_1.25rem_1.25rem_color-mix(in_oklab,var(--color-shade)_35%,transparent))]"
        style={{ ...at([bx, by]), width: `${(bw / vw) * 100}%`, height: `${(bh / vh) * 100}%` }}
      />
      <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} aria-hidden className="absolute inset-0 size-full">
        {parts.map(
          (p) =>
            p.side !== 'on' && (
              // Debajo va un filo blanco para que la línea se siga sobre la foto.
              <g key={p.dot.join()} fill="none" strokeLinecap="round">
                <polyline points={line(p)} vectorEffect="non-scaling-stroke" className="stroke-surface [stroke-width:3] md:[stroke-width:4]" />
                <polyline points={line(p)} vectorEffect="non-scaling-stroke" className="stroke-primary [stroke-width:1.25] md:[stroke-width:1.75]" />
              </g>
            ),
        )}
      </svg>
      {/* En celular los nombres que van encima no llevan punto, para no tapar la foto. */}
      {parts.filter((p) => !(phone && p.side === 'on')).map((p) => (
        <span key={p.dot.join()} className="absolute -translate-x-1/2 -translate-y-1/2" style={at(p.dot)}>
          <Dot />
        </span>
      ))}
      {parts.map((p) => (
        <span
          key={p.dot.join()}
          style={at(p.text)}
          className={cn(
            'absolute bg-primary text-center leading-tight font-bold whitespace-pre text-on-primary shadow-md shadow-shade/30',
            // En celular, un solo tamaño de letra en la cabeza y el cuerpo, con esquinas apenas redondeadas.
            phone ? 'rounded-md px-1 py-0.5 text-[0.625rem]' : cn('rounded-full px-[0.6em] py-[0.15em]', vw > 400 ? 'text-[clamp(0.65rem,1.85cqw,1rem)]' : 'text-[clamp(0.72rem,3cqw,1rem)]'),
            place[p.side],
          )}
        >
          {p.name}
        </span>
      ))}
    </div>
  )
}

/** Despiece del cerdo: primero la cabeza y luego el cuerpo, con cada parte señalada. */
export function Anatomy() {
  return (
    <div className="mx-auto max-w-[96rem] space-y-8 px-4 pt-28 pb-10 max-md:px-2 lg:px-8 lg:pt-28">
      <h2 className="text-center text-4xl leading-none font-bold tracking-[-0.05em] md:text-5xl">
        {anatomy.title} <span className="font-script text-[1.4em] font-normal tracking-normal text-accent">{anatomy.highlight}</span>
      </h2>

      {/* El ancho se ajusta al alto de la pantalla para que entre entero. */}
      <div className="space-y-10 lg:mx-auto lg:grid lg:w-full lg:max-w-[max(64rem,calc((100svh-21rem)*2.6))] lg:grid-cols-[minmax(0,6fr)_minmax(0,9fr)] lg:items-stretch lg:gap-4 lg:space-y-0">
        {anatomy.steps.map((step, i) => (
          // Título arriba y el dibujo centrado en el alto que quede, para que los dos lados se vean parejos.
          <figure key={step.title} className="flex flex-col gap-4">
            <figcaption>
              <h3 className="text-center text-xl tracking-wide uppercase">
                <span className="text-primary">{i + 1}.</span> {step.title}
              </h3>
            </figcaption>
            <div className="lg:my-auto">
              <Figure step={step} phone className="mx-auto md:hidden" />
              <Figure step={step} className={cn('mx-auto hidden md:block', i === 0 && 'max-w-xl')} />
            </div>
          </figure>
        ))}
      </div>
    </div>
  )
}
