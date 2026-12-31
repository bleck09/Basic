import { useState, type ReactNode } from 'react'
import { Icon } from '@/components/atoms/Icon'
import { EmptyState } from '@/components/molecules/EmptyState'
import { ExportButtons } from '@/components/molecules/ExportButtons'
import { Pagination } from '@/components/molecules/Pagination'
import { SearchBar } from '@/components/molecules/SearchBar'
import { Segmented } from '@/components/molecules/Segmented'
import { cn } from '@/lib/cn'
import { SearchHeader } from './SearchHeader'
import type { TableData } from '@/lib/exportTable'

export interface RecordRow {
  key: string
  /** Foto de lo primero que lleva y cuántas cosas más hay. */
  thumb: ReactNode
  more: number
  title: string
  subtitle: string
  /** Motivo, si está anulado. */
  note?: string
  badge?: ReactNode
  amount: string
  voided: boolean
  /** Texto por el que se busca. */
  search: string
}

interface Props<T> {
  items: T[]
  row: (item: T) => RecordRow
  /** Nombres de las dos pestañas: vigentes y anuladas. */
  tabs: [string, string]
  /** "venta", "compra"... */
  noun: string
  exportData: (items: T[]) => TableData
  onOpen: (item: T) => void
  /** Con esto, buscador y pestañas van en la franja (como en Vender), con este contenido. */
  header?: ReactNode
  /** Reemplaza la lista (cargando, error, vacío) sin quitar la franja. */
  status?: ReactNode
}

/** Historial con fotos: una fila corta por registro; lo demás se ve al abrirlo. */
export function RecordList<T>({ items, row, tabs, noun, exportData, onOpen, header, status }: Props<T>) {
  const [tab, setTab] = useState<'active' | 'voided'>('active')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(12)

  const rows = items.map((item) => ({ item, info: row(item) }))
  const voided = rows.filter((r) => r.info.voided).length
  const needle = query.toLowerCase()
  const found = rows.filter((r) => r.info.voided === (tab === 'voided') && r.info.search.toLowerCase().includes(needle))
  const current = Math.min(page, Math.max(Math.ceil(found.length / pageSize) - 1, 0))

  const search = (value: string) => {
    setQuery(value)
    setPage(0)
  }
  const choose = (value: 'active' | 'voided') => {
    setTab(value)
    setPage(0)
  }

  return (
    <div className="space-y-3">
      {header ? (
        <SearchHeader
          search={query}
          onSearch={search}
          placeholder={`Buscar ${noun}`}
          label="Estado"
          value={tab}
          onChange={choose}
          tabs={[
            { value: 'active', label: tabs[0], count: rows.length - voided, icon: 'dollar' },
            { value: 'voided', label: tabs[1], count: voided, icon: 'ban' },
          ]}
          actions={<ExportButtons data={() => exportData(found.map((r) => r.item))} />}
        >
          {header}
        </SearchHeader>
      ) : (
        <>
          <Segmented
            label="Estado"
            value={tab}
            onChange={choose}
            options={[
              { value: 'active', label: tabs[0], count: rows.length - voided },
              { value: 'voided', label: tabs[1], count: voided },
            ]}
            className="w-fit max-sm:w-full"
          />
          <div className="flex items-center gap-2">
            <SearchBar value={query} onChange={search} placeholder={`Buscar ${noun}`} />
            <span className="ml-auto flex gap-2">
              <ExportButtons data={() => exportData(found.map((r) => r.item))} />
            </span>
          </div>
        </>
      )}

      {status ?? (!found.length ? (
        <EmptyState />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-card border border-border bg-surface">
          {found.slice(current * pageSize, (current + 1) * pageSize).map(({ item, info }) => (
            <li key={info.key}>
              <button type="button" aria-label={`Ver ${noun} ${info.title}`} onClick={() => onOpen(item)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-bg">
                <span className="relative shrink-0">
                  {info.thumb}
                  {info.more > 0 && (
                    <span className="absolute -right-1.5 -bottom-1.5 rounded-full border-2 border-surface bg-primary px-1.5 text-xs font-bold text-on-primary">+{info.more}</span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold">{info.title}</span>
                  <span className="block text-xs whitespace-nowrap text-muted">{info.subtitle}</span>
                  {info.note && <span className="line-clamp-1 text-xs font-semibold text-danger">{info.note}</span>}
                </span>
                {info.badge}
                <span className={cn('shrink-0 text-right font-bold sm:w-24', info.voided && 'text-muted line-through')}>{info.amount}</span>
                <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
                  <Icon name="eye" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      ))}

      <Pagination
        page={current}
        pageSize={pageSize}
        total={found.length}
        onPage={setPage}
        onPageSize={(size) => {
          setPageSize(size)
          setPage(0)
        }}
      />
    </div>
  )
}
