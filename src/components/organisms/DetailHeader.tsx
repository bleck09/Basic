import type { ReactNode } from 'react'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge, type BadgeTone } from '@/components/atoms/Badge'
import { Icon } from '@/components/atoms/Icon'

interface Props {
  title: string
  subtitle?: string
  status?: { label: string; tone?: BadgeTone }
  people?: { name: string; photo?: string }[]
  stats?: { label: string; value: string }[]
  back: { label: string; onClick: () => void }
  /** Lo que va pegado debajo del banner, normalmente las pestañas. */
  children?: ReactNode
}

/** Cabecera grande de una ficha: volver, estado, título, personas y cifras. */
export function DetailHeader({ title, subtitle, status, people = [], stats = [], back, children }: Props) {
  return (
    <section className="overflow-hidden rounded-card border border-border bg-surface shadow-md">
      <div className="relative overflow-hidden bg-linear-to-r from-primary to-accent p-4 text-on-primary sm:p-6">
        <span aria-hidden className="absolute -top-24 -right-10 size-64 rounded-full bg-on-primary/10" />
        <button type="button" onClick={back.onClick} className="relative flex items-center gap-1 rounded-full bg-on-primary/20 py-1.5 pr-4 pl-3 text-sm font-semibold hover:bg-on-primary/30">
          <Icon name="prev" /> {back.label}
        </button>
        <div className="relative mt-4 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0 space-y-2">
            {status && (
              <Badge solid tone={status.tone}>
                {status.label}
              </Badge>
            )}
            <h2 className="text-2xl font-bold wrap-anywhere sm:text-4xl">{title}</h2>
            {subtitle && <p className="text-sm">{subtitle}</p>}
            {people.length > 0 && (
              <div className="flex items-center">
                {people.slice(0, 5).map((p) => (
                  <span key={p.name} title={p.name} className="-ml-2 rounded-full ring-2 ring-on-primary/60 first:ml-0">
                    <Avatar src={p.photo} name={p.name} />
                  </span>
                ))}
                <span className="ml-3 text-sm font-semibold">{people.length} personas</span>
              </div>
            )}
          </div>
          {stats.length > 0 && (
            <dl className="grid auto-cols-fr grid-flow-col gap-2 max-sm:w-full">
              {stats.map((s) => (
                <div key={s.label} className="min-w-0 rounded-control border border-on-primary/30 bg-on-primary/15 px-3 py-2 sm:min-w-28">
                  <dt className="truncate text-xs font-semibold uppercase opacity-90">{s.label}</dt>
                  <dd className="truncate text-base font-bold sm:text-lg">{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
      {children}
    </section>
  )
}
