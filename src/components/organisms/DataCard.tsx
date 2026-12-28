import { Avatar } from '@/components/atoms/Avatar'
import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { IconButton } from '@/components/atoms/IconButton'
import { cn } from '@/lib/cn'
import type { CardInfo, RowAction } from './dataTypes'

const covers = ['from-primary to-primary-light', 'from-accent-dark to-accent', 'from-primary-dark to-blend']
/** El mismo título siempre recibe el mismo color. */
const coverFor = (title: string) => covers[[...title].reduce((sum, c) => sum + c.charCodeAt(0), 0) % covers.length]

/** La primera acción es el botón principal; el resto, botones de icono. */
export function DataCard({ info, actions }: { info: CardInfo; actions: RowAction[] }) {
  const [main, ...others] = actions
  const people = info.people ?? []

  return (
    <li className="flex flex-col overflow-hidden rounded-card border border-border bg-surface shadow-md transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className={cn('relative h-40 overflow-hidden bg-linear-to-br text-on-primary', !info.image && 'max-sm:h-24', coverFor(info.title))}>
        {info.image ? (
          <>
            <img src={info.image} alt="" className="size-full object-cover" />
            <div className="absolute inset-0 bg-linear-to-t from-overlay to-transparent" />
          </>
        ) : (
          <div className="absolute -right-8 -bottom-14 size-36 rounded-full bg-on-primary/25" />
        )}
        <div className="absolute inset-x-3 top-3 flex flex-wrap justify-between gap-2">{info.tags}</div>
        <div className="absolute inset-x-4 bottom-3">
          <h3 className="truncate text-xl font-bold drop-shadow">{info.title}</h3>
          {info.code && <p className="font-mono text-xs opacity-90">{info.code}</p>}
        </div>
      </div>

      <div className="flex-1 space-y-2 p-4">
        {info.stats && (
          <dl className="flex gap-4 rounded-control border border-border bg-bg p-3">
            {info.stats.map((s) => (
              <div key={s.label} className="min-w-0 flex-1">
                <dt className="text-xs font-semibold tracking-wide text-muted uppercase">{s.label}</dt>
                <dd className="truncate text-sm font-bold">{s.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {info.details?.map((d) => (
          <p key={d.text} className="flex items-center gap-2 text-sm wrap-anywhere text-muted">
            <Icon name={d.icon} className="size-4 shrink-0 text-primary" />
            {d.text}
          </p>
        ))}
        {info.progress !== undefined && (
          <div role="progressbar" aria-label="Avance" aria-valuenow={info.progress} aria-valuemin={0} aria-valuemax={100} className="h-1.5 overflow-hidden rounded-full bg-primary-soft">
            <div className="h-full bg-primary" style={{ width: `${info.progress}%` }} />
          </div>
        )}
      </div>

      {main && (
        <div className="mx-4 flex items-center justify-between gap-2 border-t border-border py-3">
          <div className="flex items-center">
            {people.slice(0, 5).map((p) => (
              <span key={p.name} title={p.name} className="-ml-2 rounded-full ring-2 ring-surface first:ml-0">
                <Avatar src={p.photo} name={p.name} />
              </span>
            ))}
            {people.length > 5 && <span className="ml-1 text-xs font-bold text-primary">+{people.length - 5}</span>}
          </div>
          <div className="flex gap-2">
            {others.map((a) => (
              <IconButton key={a.label} icon={a.icon} label={a.label} tone={a.tone} onClick={a.onClick} />
            ))}
            <Button className="gap-2" onClick={main.onClick}>
              <Icon name={main.icon} />
              {main.label}
            </Button>
          </div>
        </div>
      )}
    </li>
  )
}
