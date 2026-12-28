import type { ReactNode } from 'react'
import { Icon, type IconName } from '@/components/atoms/Icon'
import { cn } from '@/lib/cn'

interface Props {
  title?: string
  icon?: IconName
  /** Acción opcional, p. ej. un botón "Crear". */
  children?: ReactNode
  /** Ocupa todo el alto libre, para pantallas sin contenido. */
  fill?: boolean
}

export function EmptyState({ title = 'Sin resultados', icon = 'search', children, fill }: Props) {
  return (
    <div className={cn('flex flex-col items-center gap-3 rounded-card border border-dashed border-border bg-surface p-8 text-center', fill && 'flex-1 justify-center')}>
      <span className="flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary">
        <Icon name={icon} className="size-7" />
      </span>
      <p className="font-bold text-muted">{title}</p>
      {children}
    </div>
  )
}
