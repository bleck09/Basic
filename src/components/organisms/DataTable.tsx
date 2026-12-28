import { useState, type ReactNode } from 'react'
import { Button } from '@/components/atoms/Button'
import { SearchBar } from '@/components/molecules/SearchBar'

export interface Column<T> {
  header: string
  /** Texto de la celda; también se usa para buscar. */
  value: (row: T) => string
  render?: (row: T) => ReactNode
}

interface Props<T> {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string | number
  pageSize?: number
  /** Filtros extra junto al buscador. */
  toolbar?: ReactNode
}

export function DataTable<T>({ columns, rows, rowKey, pageSize = 5, toolbar }: Props<T>) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)

  const needle = query.toLowerCase()
  const filtered = rows.filter((row) => columns.some((c) => c.value(row).toLowerCase().includes(needle)))
  const pages = Math.max(Math.ceil(filtered.length / pageSize), 1)
  const current = Math.min(page, pages - 1)
  const visible = filtered.slice(current * pageSize, (current + 1) * pageSize)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
      <SearchBar
        value={query}
        onChange={(value) => {
          setQuery(value)
          setPage(0)
        }}
      />
      {toolbar}
      </div>
      <div className="overflow-x-auto rounded-card border border-border bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-muted">
            <tr>
              {columns.map((c) => (
                <th key={c.header} className="px-4 py-3 font-medium">
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={rowKey(row)} className="border-b border-border last:border-0">
                {columns.map((c) => (
                  <td key={c.header} className="px-4 py-3">
                    {c.render ? c.render(row) : c.value(row)}
                  </td>
                ))}
              </tr>
            ))}
            {!visible.length && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-muted">
                  Sin resultados
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-end gap-3 text-sm text-muted">
        <span>
          Página {current + 1} de {pages}
        </span>
        <Button variant="secondary" disabled={current === 0} onClick={() => setPage(current - 1)}>
          Anterior
        </Button>
        <Button variant="secondary" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>
          Siguiente
        </Button>
      </div>
    </div>
  )
}
