import { Icon, type IconName } from '@/components/atoms/Icon'

/** Datos de una ficha: icono, nombre del dato y valor. */
export function DetailList({ items }: { items: { icon: IconName; label: string; value: string }[] }) {
  return (
    <dl className="space-y-2">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-3 rounded-control border border-border bg-bg p-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
            <Icon name={item.icon} />
          </span>
          <div className="min-w-0">
            <dt className="text-xs font-semibold tracking-wide text-muted uppercase">{item.label}</dt>
            <dd className="truncate text-sm font-bold">{item.value}</dd>
          </div>
        </div>
      ))}
    </dl>
  )
}
