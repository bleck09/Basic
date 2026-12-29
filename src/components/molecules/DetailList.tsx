import { Icon, type IconName } from '@/components/atoms/Icon'
import { cn } from '@/lib/cn'

export interface Detail {
  icon: IconName
  label: string
  value: string
  /** En cuadrícula: ocupa toda la fila. */
  wide?: boolean
}

interface Props {
  items: Detail[]
  /** Filas sin caja, una debajo de otra. */
  compact?: boolean
  /** Ficha de dos columnas. */
  grid?: boolean
}

/** Datos de una ficha: icono, nombre del dato y valor. */
export function DetailList({ items, compact, grid }: Props) {
  return (
    <dl className={grid ? 'grid grid-cols-2 gap-2' : compact ? 'divide-y divide-border' : 'space-y-2'}>
      {items.map((item) => (
        <div
          key={item.label}
          className={cn('flex min-w-0 items-center gap-3', compact ? 'py-2' : 'rounded-control border border-border bg-bg p-3', grid && 'gap-2 p-2.5', grid && item.wide && 'col-span-2')}
        >
          <span className={cn('flex shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary', compact || grid ? 'size-8' : 'size-10')}>
            <Icon name={item.icon} />
          </span>
          <div className="min-w-0">
            <dt className="text-xs font-semibold tracking-wide text-muted uppercase">{item.label}</dt>
            <dd className={cn('text-sm font-bold', grid ? 'break-words' : 'truncate')}>{item.value}</dd>
          </div>
        </div>
      ))}
    </dl>
  )
}
