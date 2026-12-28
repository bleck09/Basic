import { Icon, type IconName } from '@/components/atoms/Icon'
import { cn } from '@/lib/cn'

// Variaciones de la misma familia: primario y acento.
const colors = {
  primary: 'from-primary to-primary-light',
  primaryDark: 'from-primary-dark to-primary',
  blend: 'from-primary to-blend',
  accent: 'from-accent to-blend',
  accentDark: 'from-accent-dark to-accent',
}

interface Props {
  label: string
  value: string | number
  icon: IconName
  color?: keyof typeof colors
}

export function StatCard({ label, value, icon, color = 'primary' }: Props) {
  return (
    <article className={cn('relative flex min-w-0 items-center justify-between gap-3 overflow-hidden rounded-card bg-linear-to-br p-3 text-on-primary shadow-md sm:p-4', colors[color])}>
      <div aria-hidden className="absolute -right-6 -bottom-10 size-28 rounded-full bg-on-primary/15" />
      <div className="relative min-w-0">
        <p className="truncate text-xs font-semibold sm:text-sm">{label}</p>
        <p className="text-sm font-bold break-words sm:text-2xl">{value}</p>
      </div>
      <Icon name={icon} className="absolute top-2 right-2 size-7 shrink-0 opacity-30 sm:relative sm:top-0 sm:right-0 sm:size-10 sm:opacity-70" />
    </article>
  )
}
