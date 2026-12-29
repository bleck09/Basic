import { useState, type ReactNode } from 'react'
import { IconButton } from '@/components/atoms/IconButton'
import { cn } from '@/lib/cn'
import { EmptyState } from '@/components/molecules/EmptyState'
import { ExportButtons } from '@/components/molecules/ExportButtons'
import { Pagination } from '@/components/molecules/Pagination'
import { useIsDesktop } from '@/lib/useIsDesktop'
import { DataCard } from './DataCard'
import { DataList } from './DataList'
import type { CardInfo, Column, RowAction } from './dataTypes'
import { FilterBar, type View } from './FilterBar'

interface Props<T> {
  /** Título sobre los resultados, con su total. */
  title?: string
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string | number
  /** Si se indica, se puede ver en tarjetas y la tabla muestra miniatura. */
  card?: (row: T) => CardInfo
  cardHeader?: string
  /** La foto va en la tabla, sin opción de verla en tarjetas. */
  tableOnly?: boolean
  /** En celular: lista compacta o tarjetas grandes (para cosas con imagen). */
  mobile?: 'list' | 'cards'
  actions?: (row: T) => RowAction[]
  /** Pestañas con contador, p. ej. Activos / Inactivos. */
  tabs?: { label: string; match: (row: T) => boolean }[]
  /** Filtros extra junto al buscador. */
  filters?: ReactNode
  searchPlaceholder?: string
  /** Si se indica, muestra los botones para exportar lo filtrado. */
  exportName?: string
}

export function DataTable<T>({ title, columns, rows, rowKey, card, cardHeader = 'Nombre', tableOnly, mobile = 'list', actions, tabs, filters, searchPlaceholder, exportName }: Props<T>) {
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState('all')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(6)
  const [view, setView] = useState<View>(() => (localStorage.getItem('table-view') === 'table' ? 'table' : 'cards'))
  const isDesktop = useIsDesktop()
  // En celular lo decide la pantalla; en escritorio elige la persona.
  const list = !!card && !isDesktop && mobile === 'list'
  const cards = !!card && !list && !tableOnly && (!isDesktop || view === 'cards')

  const needle = query.toLowerCase()
  const searchable = (row: T) => {
    const info = card?.(row)
    return [info?.title, info?.code, ...columns.map((c) => c.value(row))].join(' ').toLowerCase()
  }
  const activeTab = tabs?.find((t) => t.label === tab)
  const filtered = rows.filter((row) => (!activeTab || activeTab.match(row)) && searchable(row).includes(needle))
  const current = Math.min(page, Math.max(Math.ceil(filtered.length / pageSize) - 1, 0))
  const visible = filtered.slice(current * pageSize, (current + 1) * pageSize)

  const resetting =
    <V,>(set: (value: V) => void) =>
    (value: V) => {
      set(value)
      setPage(0)
    }

  const changeView = (next: View) => {
    localStorage.setItem('table-view', next)
    setView(next)
  }

  const cell = 'px-4 py-3 max-sm:px-2'

  return (
    <div className="space-y-4">
      <FilterBar
        search={{ value: query, onChange: resetting(setQuery), placeholder: searchPlaceholder }}
        tabs={
          tabs && {
            value: tab,
            onChange: resetting(setTab),
            options: [
              { value: 'all', label: 'Todos', count: rows.length },
              ...tabs.map((t) => ({ value: t.label, label: t.label, count: rows.filter(t.match).length })),
            ],
          }
        }
        view={card && !tableOnly ? { value: view, onChange: changeView } : undefined}
        actions={
          exportName && (
            <ExportButtons
              data={() => ({
                title: exportName,
                headers: [...(card ? [cardHeader] : []), ...columns.map((c) => c.header)],
                rows: filtered.map((row) => [...(card ? [card(row).title] : []), ...columns.map((c) => c.value(row))]),
              })}
            />
          )
        }
      >
        {filters}
      </FilterBar>

      {title && (
        <h2 className="text-sm font-bold tracking-wider text-primary uppercase">
          {title} ({filtered.length})
        </h2>
      )}

      {!visible.length ? (
        <EmptyState />
      ) : list ? (
        <DataList rows={visible.map((row) => ({ key: rowKey(row), info: card(row), actions: actions?.(row) ?? [] }))} />
      ) : cards ? (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((row) => (
            <DataCard key={rowKey(row)} info={card(row)} actions={actions?.(row) ?? []} />
          ))}
        </ul>
      ) : (
        <div className="overflow-x-auto rounded-card border border-border bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-bg text-xs tracking-wide uppercase">
              <tr>
                {card && <th className={cell}>{cardHeader}</th>}
                {columns.map((c) => (
                  <th key={c.header} className={cn(cell, c.wide && 'max-sm:hidden')}>
                    {c.header}
                  </th>
                ))}
                {actions && <th className={`${cell} text-center`}>Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => {
                const info = card?.(row)
                return (
                  <tr key={rowKey(row)} className="border-b border-border last:border-0 hover:bg-bg">
                    {info && (
                      <td className={cell}>
                        <div className="flex items-center gap-3">
                          {info.image ? (
                            <img src={info.image} alt="" className="size-11 shrink-0 rounded-control border-2 border-primary object-cover" />
                          ) : (
                            <span className="flex size-11 shrink-0 items-center justify-center rounded-control border-2 border-primary bg-primary-soft font-bold text-primary">
                              {info.title.slice(0, 1).toUpperCase()}
                            </span>
                          )}
                          <div>
                            <p className="font-bold">{info.title}</p>
                            {info.code && <p className="font-mono text-xs text-muted">{info.code}</p>}
                          </div>
                        </div>
                      </td>
                    )}
                    {columns.map((c) => (
                      <td key={c.header} className={cn(cell, c.wide && 'max-sm:hidden')}>
                        {c.render ? c.render(row) : c.value(row)}
                      </td>
                    ))}
                    {actions && (
                      <td className={cell}>
                        <div className="flex justify-center gap-2">
                          {actions(row).map((a, i) => (
                            <IconButton key={a.label} icon={a.icon} label={a.label} tone={i === 0 ? 'primary' : a.tone} onClick={a.onClick} />
                          ))}
                        </div>
                      </td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={current} pageSize={pageSize} total={filtered.length} onPage={setPage} onPageSize={resetting(setPageSize)} />
    </div>
  )
}
