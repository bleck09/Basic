import { appConfig } from '@/config/app'
import { cn } from '@/lib/cn'

/** light: para fondos de color. */
export function Logo({ light }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <img src={appConfig.logo} alt="" className={cn('size-10', light && 'rounded-control ring-2 ring-on-primary/50')} />
      <span>
        <span className="block text-lg leading-tight font-bold uppercase">{appConfig.name}</span>
        <span className={cn('block text-xs font-semibold tracking-wider uppercase', light ? 'text-on-primary/80' : 'text-muted')}>{appConfig.subtitle}</span>
      </span>
    </span>
  )
}
