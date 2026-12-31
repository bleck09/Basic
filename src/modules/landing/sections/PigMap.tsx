import { appConfig } from '@/config/app'
import { cn } from '@/lib/cn'

/**
 * El cerdito del logo con sus partes; al elegir una se pinta.
 * Las zonas están en los puntos de la imagen (800 x 550): si cambia el logo, hay que volver a marcarlas.
 */
const hoofs = 'M0 392H62V456H0ZM0 462H98V550H0ZM558 478H632V550H558ZM622 345H710V418H622Z'

/** Zona de cada parte y dónde va su nombre (%). */
const parts: Record<string, { area: string; x: number; y: number }> = {
  Cabeza: { area: 'M370 0H800V330L650 372C560 402 470 368 415 298L370 180Z', x: 74, y: 13 },
  Paleta: { area: 'M452 290C425 370 425 470 448 550H720V345L650 372C570 400 500 370 452 290Z', x: 66, y: 72 },
  Chuleta: { area: 'M205 250H425L452 290L440 350C370 335 290 340 235 368Z', x: 41, y: 56 },
  Costilla: { area: 'M235 368C290 340 370 335 440 350L432 442C370 426 290 430 226 456Z', x: 41, y: 71 },
  Tocino: { area: 'M226 456C290 430 370 426 432 442L448 550H200Z', x: 39, y: 86 },
  Pierna: { area: 'M0 250H205L235 368L226 456L200 550H0Z', x: 17, y: 75 },
  Patitas: { area: hoofs, x: 11, y: 95 },
}
const lines = [
  'M205 262C245 340 240 450 200 545',
  'M235 368C290 340 370 335 440 350',
  'M226 456C290 430 370 426 432 442',
  'M452 290C425 370 425 470 448 545',
  'M415 298C470 368 560 402 650 372',
]

export function PigMap({ selected, onSelect }: { selected: string; onSelect: (name: string) => void }) {
  return (
    <div className="relative mx-auto w-full max-w-2xl">
      <img src={appConfig.illustration} alt="" width={800} height={550} className="w-full drop-shadow-xl" />
      {/* Encima del logo: la parte elegida y las divisiones, recortadas a la silueta. */}
      <svg viewBox="0 0 800 550" aria-hidden className="absolute inset-0 size-full">
        <defs>
          <mask id="pig-shape" style={{ maskType: 'alpha' }}>
            <image href={appConfig.illustration} width="800" height="550" />
          </mask>
        </defs>
        <g mask="url(#pig-shape)">
          {parts[selected] && <path d={parts[selected].area} className="fill-primary/55" />}
          <g fill="none" strokeLinecap="round" strokeDasharray="12 10">
            {lines.map((d) => (
              <path key={d} d={d} className="stroke-primary" strokeWidth="4" />
            ))}
          </g>
        </g>
      </svg>
      {Object.entries(parts).map(([name, p]) => (
        <button
          key={name}
          type="button"
          aria-pressed={selected === name}
          onClick={() => onSelect(name)}
          style={{ left: `${p.x}%`, top: `${p.y}%` }}
          className={cn(
            'absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-2 py-0.5 text-[0.7rem] font-bold whitespace-nowrap shadow-lg transition hover:scale-110 sm:px-4 sm:py-1.5 sm:text-sm md:text-base lg:px-3 lg:py-1 lg:text-xs xl:text-sm',
            selected === name ? 'bg-gold text-shade' : 'bg-primary text-on-primary',
          )}
        >
          {name}
        </button>
      ))}
    </div>
  )
}
