import { useState, type ReactNode } from 'react'
import { Avatar } from '@/components/atoms/Avatar'
import { Icon } from '@/components/atoms/Icon'
import { cn } from '@/lib/cn'
import { BottomSheet } from './BottomSheet'
import type { CardInfo, RowAction } from './dataTypes'

interface Row {
  key: string | number
  info: CardInfo
  actions: RowAction[]
}

/** Lista compacta del celular. Al tocar una fila salen sus acciones; si hay una sola, se ejecuta. */
export function DataList({ rows }: { rows: Row[] }) {
  const [selected, setSelected] = useState<Row | null>(null)

  return (
    <>
      <ul className="space-y-2">
        {rows.map((row) => {
          const { info, actions } = row
          const content: ReactNode = (
            <>
              {info.icon ? (
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                  <Icon name={info.icon} className="size-5" />
                </span>
              ) : (
                <Avatar src={info.image} name={info.title} />
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">{info.title}</span>
                <span className="block truncate text-xs text-muted">{info.subtitle ?? info.code}</span>
              </span>
              {info.badge}
              {info.value && <span className="shrink-0 text-sm font-bold text-primary">{info.value}</span>}
              {actions.length > 0 && <Icon name={actions.length > 1 ? 'more' : actions[0].icon} className="size-5 shrink-0 text-muted" />}
            </>
          )
          const style = 'flex w-full items-center gap-3 rounded-card border border-border bg-surface p-3 text-left shadow-sm'
          return (
            <li key={row.key}>
              {actions.length ? (
                <button type="button" className={cn(style, 'active:bg-primary-soft')} onClick={() => (actions.length > 1 ? setSelected(row) : actions[0].onClick())}>
                  {content}
                </button>
              ) : (
                <div className={style}>{content}</div>
              )}
            </li>
          )
        })}
      </ul>

      {selected && (
        <BottomSheet label={selected.info.title} onClose={() => setSelected(null)}>
          <h2 className="mb-3 truncate text-lg font-bold">{selected.info.title}</h2>
          <div className="space-y-2">
            {selected.actions.map((action) => (
              <button
                key={action.label}
                type="button"
                className={cn(
                  'flex w-full items-center gap-3 rounded-control border border-border bg-bg px-4 py-3 text-sm font-bold',
                  action.tone === 'danger' && 'text-danger',
                )}
                onClick={() => {
                  setSelected(null)
                  action.onClick()
                }}
              >
                <Icon name={action.icon} className={cn('size-5', action.tone !== 'danger' && 'text-primary')} />
                {action.label}
              </button>
            ))}
          </div>
        </BottomSheet>
      )}
    </>
  )
}
