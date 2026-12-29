import type { ReactNode } from 'react'
import { appConfig } from '@/config/app'
import { cn } from '@/lib/cn'

interface Props {
  /** Para fondos de color. */
  light?: boolean
  name?: string
  subtitle?: string
  /** Sustituye a la imagen del sistema. */
  mark?: ReactNode
}

export function Logo({ light, name = appConfig.name, subtitle = appConfig.subtitle, mark }: Props) {
  return (
    <span className="flex items-center gap-3">
      {mark ?? <img src={appConfig.logo} alt="" className={cn('size-10 shrink-0', light && 'rounded-control ring-2 ring-on-primary/50')} />}
      <span className="min-w-0">
        {/* En el menú lateral un nombre largo baja a otra línea; en las barras va en una sola. */}
        <span className={cn('block text-base leading-tight font-bold uppercase', light ? 'text-balance wrap-break-word' : 'whitespace-nowrap md:text-lg')}>{name}</span>
        <span className={cn('block text-xs font-semibold tracking-wider uppercase', light ? 'text-on-primary/80' : 'text-muted')}>{subtitle}</span>
      </span>
    </span>
  )
}
