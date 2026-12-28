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
    <article className={cn('relative flex items-center justify-between gap-3 overflow-hidden rounded-card bg-linear-to-br p-4 text-on-primary shadow-md', colors[color])}>
      <div aria-hidden className="absolute -right-6 -bottom-10 size-28 rounded-full bg-on-primary/15" />
      <div className="min-w-0">
        <p className="text-sm font-semibold">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
      <Icon name={icon} className="relative size-10 shrink-0 opacity-70" />
    </article>
  )
}
