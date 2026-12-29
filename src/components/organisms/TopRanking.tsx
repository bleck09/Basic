import { useState } from 'react'
import { Icon } from '@/components/atoms/Icon'
import { cn } from '@/lib/cn'

export interface RankingItem {
  name: string
  detail: string
  value: string
  image?: string
}

// Posición en el podio: 2º a la izquierda, 1º al centro, 3º a la derecha.
// Las tres llevan lo mismo adentro; el relleno de abajo arma la grada.
const podium = [
  { box: 'order-2 border-gold bg-linear-to-b from-gold/45 to-gold/10 pb-14', badge: 'bg-gold' },
  { box: 'order-1 border-silver bg-linear-to-b from-silver/50 to-silver/10 pb-8', badge: 'bg-silver' },
  { box: 'order-3 border-bronze bg-linear-to-b from-bronze/40 to-bronze/10 pb-2', badge: 'bg-bronze' },
]

function Picture({ item, className }: { item: RankingItem; className: string }) {
  return item.image ? (
    <img src={item.image} alt="" className={cn('rounded-control object-cover', className)} />
  ) : (
    <span aria-hidden className={cn('flex items-center justify-center rounded-control bg-linear-to-br from-primary to-accent text-xl font-bold text-on-primary', className)}>
      {item.name.slice(0, 1)}
    </span>
  )
}

/** Los 3 primeros en podio y el resto en lista. Recibe los elementos ya ordenados. */
export function TopRanking({ items }: { items: RankingItem[] }) {
  const [all, setAll] = useState(false)
  const rest = items.slice(3, all ? undefined : 10)
  return (
    <div className="space-y-4">
      <ol className="grid grid-cols-3 items-end gap-2 pt-5 sm:gap-4">
        {items.slice(0, 3).map((item, i) => (
          <li key={item.name} className={cn('relative flex min-w-0 flex-col items-center gap-1 rounded-card border p-3 text-center', podium[i].box)}>
            {i === 0 && <Icon name="crown" className="absolute -top-6 size-8 text-gold" />}
            <span className="relative">
              <Picture item={item} className="size-16" />
              <span className={cn('absolute -right-2 -bottom-2 flex size-6 items-center justify-center rounded-full border-2 border-surface text-xs font-bold', podium[i].badge)}>
                {i + 1}
              </span>
            </span>
            <span className="mt-2 flex min-h-10 w-full items-center justify-center text-sm font-bold">
              <span className="line-clamp-2">{item.name}</span>
            </span>
            <span className="text-xs text-muted">{item.detail}</span>
            <span className="text-sm font-bold">{item.value}</span>
          </li>
        ))}
      </ol>
      {rest.length > 0 && (
        <ol start={4} className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((item, i) => (
            <li key={item.name} className="flex items-center gap-3 rounded-control border border-border p-2">
              <span className="w-5 text-center text-sm font-bold text-muted">{i + 4}</span>
              <Picture item={item} className="size-10" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">{item.name}</span>
                <span className="block text-xs text-muted">{item.detail}</span>
              </span>
              <span className="text-sm font-bold">{item.value}</span>
            </li>
          ))}
        </ol>
      )}
      {items.length > 10 && (
        <button type="button" onClick={() => setAll(!all)} className="text-sm font-bold text-primary">
          {all ? 'Ver menos' : `Ver todos (${items.length})`}
        </button>
      )}
    </div>
  )
}
