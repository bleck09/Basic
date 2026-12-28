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
      {mark ?? <img src={appConfig.logo} alt="" className={cn('size-10', light && 'rounded-control ring-2 ring-on-primary/50')} />}
      <span>
        <span className="block text-base leading-tight font-bold whitespace-nowrap uppercase md:text-lg">{name}</span>
        <span className={cn('block text-xs font-semibold tracking-wider uppercase', light ? 'text-on-primary/80' : 'text-muted')}>{subtitle}</span>
      </span>
    </span>
  )
}
